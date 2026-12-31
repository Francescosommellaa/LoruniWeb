import { useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import { ActionButton } from './ActionButton'
import { Button } from './Button'
import type { ComboboxProps } from './Combobox'
import { Field } from './Field'
import { SelectIcon, SelectItems, SelectOptions } from './SelectOptions'
import { flatten, search, type ComboboxOption, type ComboboxOptions } from './combobox-search'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import { useAssistedSearch } from './useAssistedSearch'
import '../styles/floating-menu.css'
import './TextInput.css'
import './Select.css'
import './Brace.css'
import './Combobox.css'
import './MultiSelect.css'

export type MultiSelectProps = Omit<ComboboxProps, 'value' | 'defaultValue' | 'onValueChange' | 'loadOptions'> & {
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (values: string[]) => void
  minSelected?: number
  maxSelected?: number
  showSelectedFilter?: boolean
  selectAll?: boolean
  /** A parent dialog can host the field and list in a single existing surface. */
  renderInline?: (field: ReactElement, panel: ReactElement) => ReactElement
}

const empty: readonly string[] = []

// Preserve groups and keep the first occurrence of a key across page overlaps.
function uniquePage(options: ComboboxOptions) {
  const index = new Map<string, ComboboxOption>()
  function include(item: ComboboxOption) {
    if (!item.value || index.has(item.value)) return false
    index.set(item.value, item)
    return true
  }
  const page = options.flatMap<ComboboxOptions[number]>(entry => {
    if (!('options' in entry)) return include(entry) ? [entry] : []
    const group = entry.options.filter(include)
    return group.length ? [{ ...entry, options: group }] : []
  })
  return { page, index }
}

export function MultiSelect({
  id, label, surface, disabled: unavailable, required, description, invalid, errorMessage, 'aria-describedby': describedBy,
  value, defaultValue = empty, onValueChange, inputValue, onInputValueChange, filter, options,
  autoComplete = true, placeholder = 'Cerca', size = 'touch', icon, fullWidth = true, clearable, loading,
  emptyMessage = 'Nessuna opzione disponibile.', noResultsMessage = 'Nessun risultato.',
  open: controlledOpen, onOpenChange, ref, form, name, minSelected = 0, maxSelected = Infinity,
  showSelectedFilter = true, selectAll, renderInline, ...native
}: MultiSelectProps) {
  const input = useRef<HTMLInputElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const select = useRef<HTMLSelectElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const listId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [draft, setDraft] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [review, setReview] = useState(false)
  const [checked, setChecked] = useState(false)
  const inline = !!renderInline
  const disabled = unavailable || loading
  if (loading && expanded) setExpanded(false)
  const open = !disabled && (controlledOpen ?? (inline || expanded))
  const text = inputValue ?? draft
  const onlySelected = showSelectedFilter && review
  const busy = loading
  const { page, index } = useMemo(() => uniquePage(options), [options])
  const selected = useMemo(() => new Set((value ?? local).filter(Boolean)), [value, local])
  const count = selected.size
  const keys = [...selected]
  const atMax = count >= maxSelected
  const atMin = count <= minSelected
  // Cache only committed choices, never entire pages or a second source of truth for membership.
  const [saved, setSaved] = useState(new Map<string, ComboboxOption>())
  const choices = useMemo(() => [...selected].map(key =>
    index.get(key) ?? saved.get(key) ?? { value: key, label: key }), [selected, index, saved])
  // Keep the search input empty and editable even immediately after Escape.
  const preview = !open && !text && count
    ? choices.slice(0, 3).map(item => item.label).join(', ') + (count > 3 ? '…' : '')
    : ''
  if (saved.size !== count || choices.some(item => saved.get(item.value) !== item)) {
    setSaved(new Map(choices.map(item => [item.value, item])))
  }
  const filtered = useMemo(() => search(onlySelected ? choices : page, text,
    onlySelected && filter === false ? undefined : filter), [onlySelected, choices, page, text, filter])
  const available = useMemo(() => flatten(filtered).filter(item => !item.disabled), [filtered])
  const additions = available.filter(item => !selected.has(item.value))
  const all = available.length > 0 && !additions.length
  const exceeds = count + additions.length > maxSelected
  const locked = choices.some(item => item.disabled)
  const results = useMemo(() => {
    function limit(item: ComboboxOption) {
      return (selected.has(item.value) ? atMin : atMax) ? { ...item, disabled: true } : item
    }
    return filtered.map(entry => 'options' in entry ? { ...entry, options: entry.options.map(limit) } : limit(entry))
  }, [filtered, selected, atMin, atMax])
  const { items, enabled, ids, active, activeId, highlight, inputEvents, completion, suggestion, setComposing, setCursor } =
    useAssistedSearch({ results, busy, listId, open, query: text, autoComplete, editing: !!text,
      text, choose, toggle, edit, restore })
  const message = busy ? 'Caricamento in corso…' : items.length ? '' :
    onlySelected && !count ? 'Nessuna selezione.' : text.trim() && (onlySelected || page.length || filter === false)
      ? noResultsMessage : emptyMessage
  const problem = count < minSelected ? 'Scegli almeno ' + minSelected + '.' :
    count > maxSelected ? 'Scegli al massimo ' + maxSelected + '.' :
      required && !count ? 'Scegli almeno una voce.' : ''
  const feedback = errorMessage || (invalid ? 'Scelta non valida.' : problem)
  const error = invalid || (checked && problem)
  const canAdd = selectAll && !onlySelected && !busy && additions.length > 0 && !exceeds
  const canClear = clearable && count > 0 && minSelected === 0 && !locked
  const bulkActions = selectAll && clearable && minSelected === 0
  function limitHint() {
    if (busy) return ''
    if (atMax) return 'Limite raggiunto (' + maxSelected + ').'
    if (selectAll && exceeds && !onlySelected) {
      if (!count) return available.length + ' risultati. Puoi sceglierne al massimo ' + maxSelected + '.'
      const remaining = maxSelected - count
      return remaining === 1 ? 'Puoi scegliere ancora una voce.' : 'Puoi scegliere ancora ' + remaining + ' voci.'
    }
    if (minSelected > 0) {
      const minimum = minSelected === 1 ? 'Mantieni almeno una selezione.' : 'Mantieni almeno ' + minSelected + ' selezioni.'
      const removable = !atMin && available.some(item => selected.has(item.value))
      return removable ? minimum + ' Tocca una voce per rimuoverla.' : minimum
    }
    return ''
  }
  const limit = limitHint()
  const complete = !limit && !busy && !onlySelected && all
  const note = complete ? 'Tutte le voci disponibili sono selezionate.' : limit
  const showSummary = complete && canClear && selectAll

  function toggle(next: boolean) {
    if (open === next) return
    if (controlledOpen === undefined) setExpanded(next)
    onOpenChange?.(next)
  }

  function edit(next: string) {
    if (inputValue === undefined) setDraft(next)
    if (text !== next) onInputValueChange?.(next)
    setCursor(undefined)
    if (next) toggle(true)
  }

  function restore() {
    setComposing(false)
    setReview(false)
    edit('')
    toggle(false)
  }

  function focus() {
    input.current!.focus({ preventScroll: true })
  }

  function commit(next: string[]) {
    if (input.current!.matches(':disabled')) return
    focus()
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
    if (text) edit('')
  }

  function choose(key: string) {
    if (!enabled.some(item => item.value === key)) return
    commit(selected.has(key) ? keys.filter(value => value !== key) : [...keys, key])
  }

  function view(next: boolean) {
    focus()
    setCursor(undefined)
    setReview(next)
  }

  useLayoutEffect(() => {
    if (inline) return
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
  }, [inline, open, results, message, note])

  useLayoutEffect(() => {
    if (open) revealOption(list.current!, activeId)
  }, [open, activeId, text, onlySelected, message])

  useEffect(() => {
    if (inline || !open) return
    function outside(event: PointerEvent) {
      const target = event.target as Node
      if (!input.current!.parentElement!.contains(target) && !menu.current!.contains(target)) restore()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  })

  useLayoutEffect(() => {
    const field = select.current!
    field.setCustomValidity(invalid || problem ? feedback : '')
    const owner = field.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setChecked(false)
        setLocal(defaultValue)
        setDraft('')
        setExpanded(false)
        setReview(false)
        setCursor(undefined)
        const initial = new Set(value ?? defaultValue)
        for (const option of field.options) option.selected = initial.has(option.value)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, value, form, invalid, problem, feedback, setCursor])

  const panel = <div className="multiselect-panel" onMouseDown={inline ? event => event.preventDefault() : undefined}>
    {!disabled && showSelectedFilter && <div className="multiselect-tools" role="group" aria-label="Mostra">
      <Button size="small" variant={onlySelected ? 'ghost' : 'secondary'} aria-pressed={!onlySelected}
        onClick={() => view(false)}>Tutte</Button>
      <Button size="small" variant={onlySelected ? 'secondary' : 'ghost'} aria-pressed={onlySelected}
        onClick={() => view(true)}>Selezionate</Button>
    </div>}
    <div ref={list} id={listId} className="brace brace-window" data-surface={surface} role="listbox" tabIndex={-1}
      aria-label={label} aria-multiselectable="true" aria-busy={busy || undefined}>
      <SelectItems open={open} activeId={activeId}>
        <SelectOptions {...{ options: results, selected, active, ids, choose, message }} renderLabel={highlight} />
      </SelectItems>
    </div>
    {note && !showSummary && <div className="floating-caption">{note}</div>}
    {!disabled && (canAdd || canClear) && <div className="multiselect-tools multiselect-actions">
      {showSummary && <span className="multiselect-summary">
        {text.trim() ? 'Risultati selezionati' : 'Tutte selezionate'}
      </span>}
      {canAdd && <Button size="small" variant="ghost" aria-label={'Seleziona risultati (' + available.length + ')'}
        onClick={() => commit([...keys, ...additions.map(item => item.value)])}>
        Seleziona risultati
      </Button>}
      {canClear && <Button size="small" variant="ghost" aria-label={'Deseleziona tutte (' + count + ')'}
        onClick={() => commit([])}>Deseleziona tutte</Button>}
    </div>}
  </div>

  const field = <Field {...{ id, label, surface, disabled, required }} helperText={description}
    aria-describedby={describedBy} validation={error ? { state: 'error', message: feedback }
      : required || minSelected || invalid !== undefined || errorMessage ? { state: 'neutral' } : undefined}>
    {control => <div className="multiselect floating-toggle" onBlur={event => {
      if (!inline && open && !event.currentTarget.contains(event.relatedTarget)) restore()
    }}>
      <div className="text-input loruni-select" data-full={fullWidth || undefined}
        data-control-height={size}>
        <input {...native} {...inputEvents} id={control.id} ref={input} form={form} type="text" autoComplete="off"
          value={text} placeholder={preview ? undefined : placeholder} disabled={disabled} role="combobox"
          aria-autocomplete={autoComplete ? 'both' : 'list'} aria-controls={listId}
          aria-expanded={open} aria-haspopup="listbox" aria-activedescendant={activeId}
          aria-required={required} aria-invalid={control['aria-invalid']} aria-busy={busy || undefined}
          aria-describedby={[control['aria-describedby'], listId + '-info'].filter(Boolean).join(' ')} />
        {preview && <span className="text-input-line multiselect-values" data-label={preview} aria-hidden="true" />}
        {completion}
        <SelectIcon icon={icon} busy={busy} editable />
        <div className="text-input-end">
          {count > 0 && <span className="multiselect-total" data-single-digit={count < 10 || undefined} aria-hidden="true">
            <span className="multiselect-count">{count}</span>{count === 1 ? ' scelta' : ' scelte'}
          </span>}
          {!inline && <ActionButton action="chevron" direction="down" embedded aria-label={(open ? 'Chiudi ' : 'Apri ') + label}
            aria-controls={listId} expanded={open} disabled={disabled} onExpandedChange={expanded => {
              focus()
              if (expanded) toggle(true)
              else restore()
            }} />}
        </div>
      </div>
      {!inline && <div ref={menu} className="select-menu floating-menu combobox-menu multiselect-menu" popover="manual" data-surface={surface}
        data-bulk={bulkActions || undefined}
        inert={!open} aria-hidden={!open} onMouseDown={event => event.preventDefault()}
        onBeforeToggle={event => { if (event.newState === 'closed' && open) restore() }}
        onKeyDown={event => {
          if (event.key === 'Escape') {
            event.preventDefault()
            focus()
            restore()
          }
        }}>
        {panel}
      </div>}
      <span className="select-info" role="status" aria-atomic="true" id={listId + '-info'}>
        {['Selezioni ' + count + '.', preview, (open || busy) && (message || suggestion || (items.length + ' risultati.')), open && note]
          .filter(Boolean).join(' ')}
      </span>
      <select hidden multiple ref={select} {...{ name, form, disabled: unavailable, required }}
        value={keys} onChange={() => {}} onInvalid={event => {
          event.preventDefault()
          setChecked(true)
          focus()
        }}>
        {choices.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </div>}
  </Field>
  return renderInline ? renderInline(field, panel) : field
}
