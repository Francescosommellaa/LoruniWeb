import {
  useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
  type ComponentPropsWithRef,
} from 'react'
import { Search } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { useAssistedSearch } from './useAssistedSearch'
import { Field } from './Field'
import type { SelectProps } from './Select'
import { SelectIcon, SelectItems, SelectOptions } from './SelectOptions'
import { prepareSelection } from '../motion/selection'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import {
  flatten, search,
  type ComboboxFilter, type ComboboxOption, type ComboboxOptions,
} from './combobox-search'
import '../styles/floating-menu.css'
import './TextInput.css'
import './Select.css'
import './Brace.css'
import './Combobox.css'

export type { ComboboxOption, ComboboxGroup, ComboboxOptions } from './combobox-search'
export type ComboboxProps = Omit<SelectProps, 'options' | 'ref' | 'onFocus' | 'onBlur' | 'autoComplete'> &
  Pick<ComponentPropsWithRef<'input'>, 'ref' | 'onFocus' | 'onBlur'> & {
    options: ComboboxOptions
    segment?: { normalize?: (text: string) => string | undefined, readOnly?: boolean }
    inputValue?: string
    onInputValueChange?: (text: string) => void
    filter?: ComboboxFilter
    loadOptions?: (query: string, signal: AbortSignal) => Promise<ComboboxOptions>
    autoComplete?: boolean
    noResultsMessage?: string
    open?: boolean
    onOpenChange?: (open: boolean) => void
  }

function useResults(options: ComboboxOptions, query: string, filter: ComboboxFilter | undefined,
  load: ComboboxProps['loadOptions'], open: boolean) {
  const request = useMemo(() => load && open ? { load, query } : undefined, [load, open, query])
  const [response, setResponse] = useState<{ request: typeof request, options?: ComboboxOptions }>()
  useEffect(() => {
    if (!request) return
    const controller = new AbortController()
    const { signal } = controller
    request.load(request.query, signal).then(
      result => { if (!signal.aborted) setResponse({ request, options: result }) },
      () => { if (!signal.aborted) setResponse({ request }) },
    )
    return () => controller.abort()
  }, [request])
  const current = response?.request === request ? response : undefined
  const results = useMemo(() => load ? current?.options ?? [] : search(options, query, filter),
    [load, current, options, query, filter])
  return {
    results,
    pending: load && open && !current,
    failed: load && open && current && !current.options,
  }
}

export function Combobox({
  id, label, surface, disabled: unavailable, required, description, invalid, errorMessage, 'aria-describedby': describedBy,
  value, defaultValue = '', onValueChange, inputValue, onInputValueChange, filter, options, loadOptions,
  autoComplete = true, placeholder = 'Cerca nell’elenco', size = 'touch', icon = <Search />, fullWidth = true, clearable, loading,
  emptyMessage = 'Nessuna opzione disponibile.', noResultsMessage = 'Nessun risultato.',
  open: controlledOpen, onOpenChange, ref, form, name, onBlur, segment, ...native
}: ComboboxProps) {
  const input = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const select = useRef<HTMLSelectElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const listId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [saved, setSaved] = useState<ComboboxOption>()
  const [draft, setDraft] = useState<{ text: string, prefix?: string }>()
  const [expanded, setExpanded] = useState(false)
  const [closing, setClosing] = useState<Pick<ComponentPropsWithRef<typeof SelectOptions>, 'options' | 'ids' | 'renderLabel'>>()
  const [missing, setMissing] = useState(false)
  // An explicit load locks the whole field. A pending lookup still accepts corrections.
  const disabled = unavailable || loading
  const locked = disabled || segment?.readOnly
  if (loading && expanded) setExpanded(false)
  const open = !locked && (controlledOpen ?? expanded)
  if (open && closing) setClosing(undefined)
  if (segment && locked && (expanded || draft)) {
    setExpanded(false)
    setDraft(undefined)
  }
  const key = value ?? local
  const source = useMemo(() => flatten(options), [options])
  const found = source.find(item => item.value === key)
  const custom = segment?.normalize?.(key)
  const choice = found ?? (custom && custom === key ? { value: key, label: key } : undefined)
    ?? ((loadOptions || filter === false) && saved?.value === key ? saved : undefined)
  const selected = choice?.value && !choice.disabled ? choice : undefined
  const confirmed = (segment ? selected?.value : selected?.label) ?? ''
  const text = inputValue ?? draft?.text ?? confirmed
  const query = draft !== undefined || text !== confirmed ? text : ''
  // Keep the accepted remote row available for Enter without a second request.
  const lookup = loadOptions && draft?.text === text ? draft.prefix ?? query : query
  const { results: matches, pending, failed } = useResults(options, lookup, filter, loadOptions, open)
  const candidate = draft && segment?.normalize?.(query)
  // Keep the full custom value available in the menu even after confirmation.
  const extra = draft ? candidate : custom
  const results = useMemo(() => extra && !source.some(item => item.value === extra)
    ? [{ label: extra, value: extra }, ...matches] : matches, [extra, matches, source])
  const busy = loading || pending
  const { items, enabled, ids, active, activeId, highlight, inputEvents, completion, suggestion, setComposing, setCursor } =
    useAssistedSearch({ results, busy, listId, open, query, autoComplete, editing: draft !== undefined,
      text, choose, toggle, edit, restore, segment: !!segment && !segment.normalize, candidate })
  const selectedRow = items.find(item => item.value === selected?.value)
  const targetId = activeId ?? (selectedRow && ids.get(selectedRow))
  const message = busy ? 'Caricamento in corso…' : failed ? 'Caricamento non riuscito.' :
    items.length ? '' : query.trim() && (source.length || loadOptions || filter === false) ? noResultsMessage : emptyMessage
  const error = invalid || (required && missing && !selected)
  const feedback = errorMessage || (invalid ? 'Scelta non valida.' : 'Scegli un’opzione.')

  function toggle(next: boolean) {
    if (next === open) return
    if (controlledOpen === undefined) setExpanded(next)
    onOpenChange?.(next)
  }

  function restore() {
    setComposing(false)
    setCursor(undefined)
    setDraft(undefined)
    if (text !== confirmed) onInputValueChange?.(confirmed)
    toggle(false)
  }

  function edit(next: string, acceptedValue?: string) {
    setDraft({ text: next, prefix: acceptedValue ? query : undefined })
    setCursor(acceptedValue)
    onInputValueChange?.(next)
    toggle(true)
  }

  function finish() {
    if (candidate && enabled.some(item => item.value === candidate)) choose(candidate, false)
    else restore()
  }

  function choose(next: string, focus = true) {
    const item = enabled.find(option => option.value === next)
    if (locked || (next ? !item : !clearable) || input.current!.matches(':disabled')) return
    // Resetting the input can reorder or discard the results under the moving choice.
    if (focus && item && prepareSelection(ids.get(item)) && (query || loadOptions)) {
      setClosing({ options: results, ids, renderLabel: highlight })
    }
    if (focus) input.current!.focus({ preventScroll: true })
    setSaved(item)
    setDraft(undefined)
    setCursor(undefined)
    setMissing(false)
    if (value === undefined) setLocal(next)
    if (next !== key) onValueChange?.(next)
    onInputValueChange?.((segment ? item?.value : item?.label) ?? '')
    toggle(false)
  }

  useLayoutEffect(() => {
    const popup = menu.current!
    const field = input.current!
    if (!open) {
      if (popup.matches(':popover-open')) popup.hidePopover()
      return
    }
    if (!popup.matches(':popover-open')) {
      prepareSelect(field, popup)
      popup.showPopover()
    }
    return positionSelect(field, popup)
  }, [open, results, message])

  useLayoutEffect(() => {
    if (!open) return
    revealOption(menu.current!, targetId)
  }, [open, targetId, query, message, results])

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!input.current!.parentElement!.contains(event.target as Node)) finish()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  })

  useLayoutEffect(() => {
    const field = select.current!
    field.setCustomValidity(invalid ? feedback : '')
    const owner = field.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setMissing(false)
        setLocal(defaultValue)
        setDraft(undefined)
        setCursor(undefined)
        setExpanded(false)
        field.value = value ?? defaultValue
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, value, form, invalid, feedback, setCursor])

  return <Field {...{ id, label, surface, disabled, required }} helperText={description}
    aria-describedby={describedBy} validation={error ? { state: 'error', message: feedback }
      : required || invalid !== undefined || errorMessage ? { state: 'neutral' } : undefined}>
    {control => <div className="text-input loruni-select floating-toggle" data-full={fullWidth || undefined}
      data-control-height={size}>
      <input {...native} id={control.id} ref={input} form={form} type="text" autoComplete="off"
        value={text} placeholder={placeholder} disabled={disabled} readOnly={segment?.readOnly} role="combobox"
        spellCheck={segment ? false : undefined} autoCapitalize={segment ? 'none' : undefined}
        aria-autocomplete={autoComplete ? 'both' : 'list'} aria-controls={listId}
        aria-expanded={open} aria-haspopup="listbox" aria-activedescendant={activeId}
        aria-required={required} aria-invalid={control['aria-invalid']} aria-busy={busy || undefined}
        aria-describedby={[control['aria-describedby'], listId + '-info'].filter(Boolean).join(' ')}
        {...segment?.readOnly ? {} : inputEvents}
        onFocus={event => {
          if (segment && !draft) event.currentTarget.select()
          native.onFocus?.(event)
        }}
        onClick={event => {
          if (locked) return
          if (segment && !open) event.currentTarget.select()
          inputEvents.onClick?.(event)
        }}
        onBlur={event => {
          if (!menu.current?.contains(event.relatedTarget) && (open || draft !== undefined)) finish()
          onBlur?.(event)
        }} />
      {completion}
      {!segment && <SelectIcon icon={icon} busy={busy} editable />}
      <div className="text-input-end">
        {clearable && (selected || text) && !disabled &&
          <ActionButton action="remove" embedded className="text-input-clear" aria-label={'Cancella ' + label}
            onRemove={() => choose('')} />}
        <ActionButton action="chevron" direction="down" embedded aria-label={(open ? 'Chiudi ' : 'Apri ') + label}
          aria-controls={listId} expanded={open} disabled={locked} onExpandedChange={expanded => {
            input.current!.focus({ preventScroll: true })
            if (expanded) toggle(true)
            else restore()
          }} />
      </div>
      <div ref={menu} id={listId} className="select-menu floating-menu brace combobox-menu" popover="manual"
        role="listbox" aria-label={label} aria-busy={busy || undefined}
        inert={!open} aria-hidden={!open} onMouseDown={event => event.preventDefault()}
        onBeforeToggle={event => { if (event.newState === 'closed' && open) restore() }}>
        <SelectItems open={open} activeId={activeId}>
          <SelectOptions {...(closing ?? { options: results, ids, renderLabel: highlight })}
            {...{ selected, active, choose }} message={closing ? '' : message} />
        </SelectItems>
      </div>
      <span className="select-info" role="status" aria-atomic="true" id={listId + '-info'}>
        {message || suggestion || (selected ? 'Selezione ' + selected.label : '')}
      </span>
      <select hidden ref={select} {...{ name, form, disabled: unavailable, required }}
        value={selected?.value ?? ''} onChange={event => choose(event.target.value)}
        onInvalid={event => {
          event.preventDefault()
          setMissing(event.currentTarget.validity.valueMissing)
          input.current?.focus()
        }}>
        <option value="" disabled={unavailable} />
        {selected && <option value={selected.value} disabled={unavailable}>{confirmed}</option>}
      </select>
    </div>}
  </Field>
}
