import { useRef, useState } from 'react'
import { Check, ListFilterPlus, LockKeyhole, Plus } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { Button } from './Button'
import { NestedSelect, type NestedSelectGroup } from './Select'
import type { ComboboxOption } from './combobox-search'
import './SplitButton.css'
import './Filters.css'

type Named = { key: string, label: string }
type Choice = Named & { options: readonly ComboboxOption[], multiple?: boolean } & (
  | { persistent?: false, suggestion?: string }
  | { persistent: true, defaultValue?: string, emptyLabel?: string }
)
type Toggle = Named & { boolean: true, description?: string }
type Fixed = Named & { readOnly: string }
export type Filter = Choice | Toggle | Fixed
type FilterValue = string | true | readonly string[]
export type FilterValues = Partial<Record<string, FilterValue>>
export type FiltersProps = {
  surface?: 'light' | 'dark'
  filters: readonly Filter[]
  label?: string
  value?: FilterValues
  defaultValue?: FilterValues
  onValueChange?: (values: FilterValues) => void
}

function multipleValues(value?: FilterValue): readonly string[] {
  return Array.isArray(value) ? value : []
}

function selectionLabel(filter: Choice, value?: FilterValue) {
  const keys = new Set(filter.multiple ? multipleValues(value) : [value])
  return filter.options.filter(item => keys.has(item.value)).map(item => item.label).join(', ')
}

function initialOption(filter: Choice) {
  if (filter.persistent) return filter.options.find(item => !item.disabled && item.value === filter.defaultValue)
}

function resolveValues(filters: readonly Filter[], current: FilterValues) {
  const values: FilterValues = Object.create(null)
  for (const filter of filters) {
    if ('readOnly' in filter) continue
    const raw = Object.hasOwn(current, filter.key) ? current[filter.key] : undefined
    if ('boolean' in filter) {
      if (raw === true) values[filter.key] = true
    } else if (filter.multiple) {
      const keys = new Set(multipleValues(raw))
      const chosen = filter.options.filter(item => !item.disabled && keys.has(item.value)).map(item => item.value)
      const initial = initialOption(filter)
      if (chosen.length) values[filter.key] = chosen
      else if (initial) values[filter.key] = [initial.value]
    } else {
      const option = filter.options.find(item => !item.disabled && item.value === raw) ?? initialOption(filter)
      if (option) values[filter.key] = option.value
    }
  }
  return values
}

export function Filters({ filters, label = 'Filtri', surface = 'light', value, defaultValue = {}, onValueChange }: FiltersProps) {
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

  function change(key: string, next?: FilterValue) {
    const changed = { ...values, [key]: next }
    if (next === undefined) delete changed[key]
    update(changed)
  }

  function remove(key: string) {
    add.current?.focus({ preventScroll: true })
    change(key)
  }

  function group(filter: Choice, editing = false): NestedSelectGroup {
    const { key, label, options } = filter
    const value = values[key]
    const initial = initialOption(filter)
    if (filter.multiple) return {
      key, label, options, multiple: true, value: multipleValues(value), minSelected: initial ? 1 : 0,
      onValueChange: next => {
        if (!next.length && editing && !filter.persistent) remove(key)
        else change(key, next.length ? next : undefined)
      },
    }
    return {
      key, label, options, value: typeof value === 'string' ? value : undefined,
      emptyLabel: filter.persistent && !initial ? filter.emptyLabel ?? 'Tutti' : undefined,
      onValueChange: next => change(key, next || undefined),
    }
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
              change(key, filter.multiple ? [hint.value] : hint.value)
            }}>{caption}</Button>)
        }
      }
      continue
    }
    const caption = toggle ? name : name + ' · ' + (selectionLabel(filter, values[key]) || (permanent && filter.emptyLabel) || 'Tutti')
    const chip = <div key={key} className={permanent ? 'filter-chip' : 'filter-chip split-button motion-rise motion-fade'}>
      {toggle ? <Button variant="secondary" icon={<Check />} aria-pressed onClick={() => remove(key)}>{name}</Button>
        : <NestedSelect label={caption} group={group(filter, true)} surface={surface} />}
      {!permanent && <ActionButton action="remove" variant="secondary"
        aria-label={'Rimuovi ' + caption} onRemove={() => remove(key)} />}
    </div>
    if (permanent) pinned.push(chip)
    else applied.push(chip)
  }

  return <div className="loruni-filters" role="group" aria-label={label}>
    {available.length > 0 && <NestedSelect ref={add} surface={surface} label="Aggiungi filtro"
      icon={<ListFilterPlus />} searchLabel="Cerca un filtro" backLabel="Torna ai filtri"
      groups={available.map(filter => 'boolean' in filter ? {
        key: filter.key, label: filter.label, description: filter.description,
        checked: values[filter.key] === true,
        onCheckedChange: checked => change(filter.key, checked || undefined),
      } : group(filter))} />}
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
