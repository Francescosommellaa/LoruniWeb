import {
  useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
  type ComponentPropsWithRef, type KeyboardEvent,
} from 'react'
import { ChevronDown, X } from 'lucide-react'
import { Field } from './Field'
import type { SelectProps } from './Select'
import { SelectOptions } from './SelectOptions'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import {
  flatten, fold, matchRange, search,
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

function atEnd(input: HTMLInputElement) {
  return input.selectionStart === input.value.length && input.selectionEnd === input.value.length
}

export function Combobox({
  id, label, surface, disabled, required, description, invalid, errorMessage, 'aria-describedby': describedBy,
  value, defaultValue = '', onValueChange, inputValue, onInputValueChange, filter, options, loadOptions,
  autoComplete = true, placeholder = 'Cerca', size = 'touch', icon, fullWidth = true, clearable, loading,
  emptyMessage = 'Nessuna opzione disponibile.', noResultsMessage = 'Nessun risultato.',
  open: controlledOpen, onOpenChange, ref, form, name, onBlur, ...native
}: ComboboxProps) {
  const input = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const select = useRef<HTMLSelectElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const listId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [saved, setSaved] = useState<ComboboxOption>()
  const [draft, setDraft] = useState<string>()
  const [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState<string>()
  const [composing, setComposing] = useState(false)
  const [end, setEnd] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [missing, setMissing] = useState(false)
  const open = !disabled && (controlledOpen ?? expanded)
  const key = value ?? local
  const source = useMemo(() => flatten(options), [options])
  const found = source.find(item => item.value === key)
  const choice = found ?? ((loadOptions || filter === false) && saved?.value === key ? saved : undefined)
  const selected = choice?.value && !choice.disabled ? choice : undefined
  const confirmed = selected?.label ?? ''
  const text = inputValue ?? draft ?? confirmed
  const query = draft !== undefined || text !== confirmed ? text : ''
  const { results, pending, failed } = useResults(options, query, filter, loadOptions, open)
  const busy = loading || pending
  const items = useMemo(() => flatten(results), [results])
  const enabled = useMemo(() => busy ? [] : items.filter(item => item.value && !item.disabled), [busy, items])
  const ids = useMemo(() => new Map(items.map((item, index) => [item, listId + '-' + index])), [items, listId])
  const active = open ? enabled.find(item => item.value === cursor) : undefined
  const activeId = active && ids.get(active)
  const selectedRow = items.find(item => item.value === selected?.value)
  const targetId = activeId ?? (selectedRow && ids.get(selectedRow))
  const needle = fold(query)
  const candidate = autoComplete && open && end && !scrolled && !composing && needle
    ? active ?? enabled.find(item => fold(item.label).startsWith(needle)) : undefined
  const match = candidate && matchRange(candidate.label, needle)
  const suffix = candidate && match?.start === 0 ? candidate.label.slice(match.end) : ''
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

  function edit(next: string) {
    setDraft(next)
    setCursor(undefined)
    onInputValueChange?.(next)
    toggle(true)
  }

  function choose(next: string) {
    const item = enabled.find(option => option.value === next)
    if ((next ? !item : !clearable) || input.current!.matches(':disabled')) return
    input.current!.focus({ preventScroll: true })
    setSaved(item)
    setDraft(undefined)
    setCursor(undefined)
    setMissing(false)
    if (value === undefined) setLocal(next)
    if (next !== key) onValueChange?.(next)
    onInputValueChange?.(item?.label ?? '')
    toggle(false)
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (composing || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    switch (event.key) {
      case 'Escape':
        if (open || draft !== undefined) {
          event.preventDefault()
          restore()
        }
        break
      case 'ArrowRight':
        if (candidate && suffix && atEnd(event.currentTarget)) {
          event.preventDefault()
          edit(candidate.label)
        }
        break
      case 'Enter':
        if (open || draft !== undefined) {
          event.preventDefault()
          if (active && !event.repeat) choose(active.value)
        }
        break
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault()
        toggle(true)
        const index = active ? enabled.indexOf(active) : -1
        const next = event.key === 'ArrowDown' ? Math.min(index + 1, enabled.length - 1) :
          index < 0 ? enabled.length - 1 : Math.max(0, index - 1)
        setCursor(enabled[next]?.value)
      }
    }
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
      if (!input.current!.parentElement!.contains(event.target as Node)) restore()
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
  }, [defaultValue, value, form, invalid, feedback])

  function highlight(label: string) {
    const range = matchRange(label, fold(query.trim()))
    if (!range) return label
    return <>{label.slice(0, range.start)}<strong>{label.slice(range.start, range.end)}</strong>{label.slice(range.end)}</>
  }

  return <Field {...{ id, label, surface, disabled, required }} helperText={description}
    aria-describedby={describedBy} validation={error ? { state: 'error', message: feedback }
      : required || invalid !== undefined || errorMessage ? { state: 'neutral' } : undefined}>
    {control => <div className="text-input loruni-select floating-toggle" data-full={fullWidth || undefined}
      data-control-height={size}>
      <input {...native} id={control.id} ref={input} form={form} type="text" autoComplete="off"
        value={text} placeholder={placeholder} disabled={disabled} role="combobox"
        aria-autocomplete={autoComplete ? 'both' : 'list'} aria-controls={listId}
        aria-expanded={open} aria-haspopup="listbox" aria-activedescendant={activeId}
        aria-required={required} aria-invalid={control['aria-invalid']} aria-busy={busy || undefined}
        aria-describedby={[control['aria-describedby'], listId + '-info'].filter(Boolean).join(' ')}
        onKeyDown={navigate} onClick={() => toggle(true)}
        onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
        onSelect={event => setEnd(atEnd(event.currentTarget))}
        onScroll={event => setScrolled(event.currentTarget.scrollLeft !== 0)}
        onChange={event => {
          setEnd(atEnd(event.currentTarget))
          edit(event.currentTarget.value)
        }}
        onBlur={event => {
          if (!menu.current?.contains(event.relatedTarget) && (open || draft !== undefined)) restore()
          onBlur?.(event)
        }} />
      {suffix && <span className="text-input-line combobox-completion" aria-hidden="true">
        <span><span>{text}</span><span className="combobox-suggestion">{suffix}</span></span>
      </span>}
      {icon && <span className="text-input-start" aria-hidden="true">{icon}</span>}
      <div className="text-input-end">
        {clearable && (selected || text) && !disabled &&
          <button type="button" className="text-input-clear" aria-label={'Cancella ' + label}
            onMouseDown={event => event.preventDefault()} onClick={() => choose('')}>
            <X aria-hidden="true" />
          </button>}
        <button type="button" tabIndex={-1} aria-label={(open ? 'Chiudi ' : 'Apri ') + label}
          aria-controls={listId} aria-expanded={open} disabled={disabled}
          onMouseDown={event => event.preventDefault()} onClick={() => {
            input.current!.focus({ preventScroll: true })
            if (open) restore()
            else toggle(true)
          }}>
          <ChevronDown className="floating-chevron" aria-hidden="true" />
        </button>
      </div>
      <div ref={menu} id={listId} className="select-menu floating-menu brace combobox-menu" popover="manual"
        role="listbox" aria-label={label} aria-busy={busy || undefined}
        inert={!open} aria-hidden={!open} onMouseDown={event => event.preventDefault()}
        onBeforeToggle={event => { if (event.newState === 'closed' && open) restore() }}>
        <div className="select-items">
          <SelectOptions {...{ options: results, selected, active, ids, choose, message }} renderLabel={highlight} />
        </div>
      </div>
      <span className="select-info" role="status" aria-atomic="true" id={listId + '-info'}>
        {message || (suffix && candidate ? 'Suggerimento ' + candidate.label + '. Freccia destra per completare.' :
          selected ? 'Selezione ' + confirmed : '')}
      </span>
      <select hidden ref={select} {...{ name, form, disabled, required }}
        value={selected?.value ?? ''} onChange={event => choose(event.target.value)}
        onInvalid={event => {
          event.preventDefault()
          setMissing(event.currentTarget.validity.valueMissing)
          input.current?.focus()
        }}>
        <option value="" />
        {selected && <option value={selected.value}>{confirmed}</option>}
      </select>
    </div>}
  </Field>
}
