import { useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowLeft, Check, ListFilterPlus, LockKeyhole, Plus } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { Button } from './Button'
import { Chevron } from './Chevron'
import { SelectOptions } from './SelectOptions'
import { TextInput } from './TextInput'
import { search, type ComboboxOption } from './combobox-search'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import { useAssistedSearch } from './useAssistedSearch'
import './Combobox.css'
import './SplitButton.css'
import './Filters.css'

type Named = { key: string, label: string }
type Choice = Named & { options: readonly ComboboxOption[] } & (
  | { persistent?: false, suggestion?: string }
  | { persistent: true, defaultValue?: string, emptyLabel?: string }
)
type Toggle = Named & { boolean: true, description?: string }
type Fixed = Named & { readOnly: string }
export type Filter = Choice | Toggle | Fixed
export type FilterValues = Partial<Record<string, string | true>>
export type FiltersProps = {
  filters: readonly Filter[]
  label?: string
  value?: FilterValues
  defaultValue?: FilterValues
  onValueChange?: (values: FilterValues) => void
}

type Change = (key: string, value?: string | true) => void

function initialOption(filter: Choice) {
  if (filter.persistent) return filter.options.find(item => !item.disabled && item.value === filter.defaultValue)
}

function Picker({ anchor, edit, caption, filters, values, change }: {
  anchor?: RefObject<HTMLButtonElement | null>
  edit?: Choice
  caption?: string
  filters: readonly (Choice | Toggle)[]
  values: FilterValues
  change: Change
}) {
  const local = useRef<HTMLButtonElement>(null)
  const trigger = anchor ?? local
  const menu = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const listId = id + '-list'
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<string>()
  const [query, setQuery] = useState('')
  const choice = edit ?? filters.find((f): f is Choice => f.key === step && 'options' in f)
  const label = choice?.label ?? 'Cerca un filtro'
  const optional = choice?.persistent && !initialOption(choice)
  // Use local option IDs so that the empty choice cannot collide with a caller's value.
  const options = choice ? [
    ...(optional ? [{ value: '', label: choice.emptyLabel ?? 'Tutti' }] : []),
    ...choice.options,
  ] : []
  const rows = choice ? options.map((item, index) => ({ ...item, value: String(index) }))
    : filters.map(f => ({ value: f.key, label: f.label }))
  const results = search(rows, query)
  const selected = choice ? rows[options.findIndex(item => item.value === (values[choice.key] ?? ''))] : undefined
  const { active, activeId, ids, inputEvents, items, highlight, setCursor } = useAssistedSearch({
    listId, open, results, query, text: query, editing: open, autoComplete: false,
    choose, restore: back, toggle: setOpen,
    edit(text) {
      setQuery(text)
      setCursor(undefined)
    },
  })
  const message = items.length ? '' : query.trim() ? 'Nessun risultato.' : 'Nessuna opzione disponibile.'

  function go(key?: string) {
    setStep(key)
    setQuery('')
    setCursor(undefined)
  }

  function close() {
    menu.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  function back() {
    if (step) go()
    else close()
  }

  function choose(key: string) {
    if (choice) {
      const item = options[Number(key)]
      if (!item || item.disabled) return
      close()
      change(choice.key, item.value || undefined)
      return
    }
    const filter = filters.find(f => f.key === key)
    if (!filter) return
    if ('boolean' in filter) {
      close()
      change(key, values[key] ? undefined : true)
    } else go(key)
  }

  useLayoutEffect(() => {
    if (!open) return
    const popup = menu.current!
    if (!popup.matches(':popover-open')) {
      prepareSelect(trigger.current!, popup)
      popup.showPopover({ source: trigger.current! })
    }
    const button = trigger.current!
    const view = window.visualViewport
    // A keyboard can push the anchor outside the visual viewport. Keep it
    // in view before Select measures again, without following manual scroll.
    function keepAnchor() {
      if (document.activeElement !== input.current) return
      const rect = button.getBoundingClientRect()
      const top = view?.offsetTop ?? 0
      if (rect.top >= top + (view?.height ?? innerHeight) || rect.bottom <= top) {
        button.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
    window.addEventListener('resize', keepAnchor)
    view?.addEventListener('resize', keepAnchor)
    const release = positionSelect(button, popup)
    input.current!.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('resize', keepAnchor)
      view?.removeEventListener('resize', keepAnchor)
      release()
    }
  }, [open, trigger, step])

  useLayoutEffect(() => {
    if (open) revealOption(list.current!, activeId)
  }, [open, activeId, step, query])

  // Keep the native invoker for outside clicks, but prepare the first frame and
  // transfer focus together, including when a closing popover is reopened.
  return <>
    <Button ref={trigger} popoverTarget={id} aria-haspopup="dialog" aria-controls={id} aria-expanded={open}
      variant={edit ? 'secondary' : 'outline'} data-chevron={edit ? 'down' : undefined}
      prefixIcon={edit ? undefined : <ListFilterPlus />} suffixIcon={edit ? <Chevron direction="down" /> : undefined}
      onMouseDown={event => { if (open) event.preventDefault() }}
      onClick={event => {
        event.preventDefault()
        if (open) close()
        else {
          go()
          setOpen(true)
        }
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' && !open) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}>{caption ?? 'Aggiungi filtro'}</Button>
    <div id={id} ref={menu} className="select-menu floating-menu combobox-menu filter-menu" popover="auto"
      role="dialog" aria-label={caption ?? 'Aggiungi filtro'} data-surface="light" inert={!open} aria-hidden={!open}
      onBeforeToggle={event => { if (event.newState === 'closed') setOpen(false) }}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.hidePopover()
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.defaultPrevented && !event.nativeEvent.isComposing) {
          event.preventDefault()
          back()
        }
      }}>
      <div className="filter-panel" data-nested={!!step || undefined}>
        <div className="filter-search">
          {!edit && <Button className="filter-back" variant="secondary" icon={<ArrowLeft />} iconPosition="only"
            inert={!step} aria-label="Torna ai filtri" onClick={back} />}
          <TextInput {...inputEvents} type="text" size="large" label={label} ref={input} role="combobox" value={query} clearable
            autoComplete="off" placeholder={choice ? 'Cerca un valore' : 'Cerca per nome'}
            aria-expanded={open} aria-controls={listId} aria-activedescendant={activeId} aria-autocomplete="list" />
        </div>
        <div id={listId} className="brace brace-window" data-surface="light" ref={list} role="listbox"
          aria-label={label} onMouseDown={event => event.preventDefault()}>
          <div className="select-items" key={step}>
            {choice ? <SelectOptions options={results} {...{ ids, active, selected, choose }} message=""
              renderLabel={highlight} /> : items.map(item => {
              const filter = filters.find(f => f.key === item.value)!
              const toggle = 'boolean' in filter
              const value = values[filter.key]
              const detail = toggle ? filter.description : filter.options.find(o => o.value === value)?.label
              return <div key={item.value} id={ids.get(item)} role="option" aria-label={item.label}
                aria-description={detail} aria-selected={toggle ? value === true : undefined}
                data-current={active === item || undefined}
                onClick={() => choose(item.value)}>
                <span className="select-label">{highlight(item.label)}
                  {detail && <small>{detail}</small>}
                </span>
                {toggle ? value === true && <Check aria-hidden="true" /> : <Chevron direction="right" />}
              </div>
            })}
          </div>
        </div>
        <span className={message ? 'floating-caption' : 'select-info'} role="status">
          {message || (items.length === 1 ? '1 risultato' : items.length + ' risultati')}
        </span>
      </div>
    </div>
  </>
}

function resolveValues(filters: readonly Filter[], current: FilterValues) {
  const values: FilterValues = Object.create(null)
  for (const filter of filters) {
    if ('readOnly' in filter) continue
    const raw = Object.hasOwn(current, filter.key) ? current[filter.key] : undefined
    if ('boolean' in filter) {
      if (raw === true) values[filter.key] = true
    } else {
      const option = filter.options.find(item => !item.disabled && item.value === raw) ?? initialOption(filter)
      if (option) values[filter.key] = option.value
    }
  }
  return values
}

export function Filters({ filters, label = 'Filtri', value, defaultValue = {}, onValueChange }: FiltersProps) {
  const [local, setLocal] = useState(defaultValue)
  const add = useRef<HTMLButtonElement>(null)
  const values = resolveValues(filters, value ?? local)
  const available: (Choice | Toggle)[] = []
  const pinned = []
  const applied = []
  const hints = []

  function update(next: FilterValues) {
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
  }

  function change(key: string, next?: string | true) {
    const changed = { ...values, [key]: next }
    if (next === undefined) delete changed[key]
    update(changed)
  }

  function remove(key: string) {
    add.current?.focus({ preventScroll: true })
    change(key)
  }

  for (const filter of filters) {
    const { key, label: name } = filter
    if ('readOnly' in filter) {
      pinned.push(<span key={key} className="filter-fixed" data-control-height="default">
        <LockKeyhole aria-label="Sola lettura" role="img" />
        <span>{name + ' · ' + filter.readOnly}</span>
      </span>)
      continue
    }
    const toggle = 'boolean' in filter
    const permanent = !toggle && filter.persistent
    if (!permanent) available.push(filter)
    if (!permanent && !values[key]) {
      if ('suggestion' in filter && filter.suggestion) {
        const hint = filter.options.find(o => !o.disabled && o.value === filter.suggestion)
        if (hint) {
          const caption = name + ' · ' + hint.label
          hints.push(<Button key={key} variant="outline" className="filter-hint" icon={<Plus />}
            aria-label={'Applica ' + caption} onClick={() => {
              add.current?.focus({ preventScroll: true })
              change(key, hint.value)
            }}>{caption}</Button>)
        }
      }
      continue
    }
    const item = !toggle && filter.options.find(o => o.value === values[key])
    const caption = item ? name + ' · ' + item.label : permanent ? name + ' · ' + (filter.emptyLabel ?? 'Tutti') : name
    const chip = <div key={key} className={permanent ? 'filter-chip' : 'filter-chip split-button'}>
      {toggle ? <Button variant="secondary" icon={<Check />} aria-pressed onClick={() => remove(key)}>{name}</Button>
        : <Picker edit={filter} {...{ caption, values, change }} filters={[]} />}
      {!permanent && <ActionButton action="remove" variant="secondary"
        aria-label={'Rimuovi ' + caption} onRemove={() => remove(key)} />}
    </div>
    if (permanent) pinned.push(chip)
    else applied.push(chip)
  }

  return <div className="loruni-filters" role="group" aria-label={label}>
    {available.length > 0 && <Picker anchor={add} filters={available} {...{ values, change }} />}
    {pinned}
    {applied}
    {hints}
    {applied.length > 1 && <Button variant="ghost" onClick={() => {
      add.current?.focus({ preventScroll: true })
      const kept = { ...values }
      for (const filter of available) delete kept[filter.key]
      update(kept)
    }}>Azzera filtri</Button>}
  </div>
}
