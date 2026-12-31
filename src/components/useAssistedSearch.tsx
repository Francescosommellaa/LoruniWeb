import { useMemo, useState, type KeyboardEvent, type InputHTMLAttributes } from 'react'
import { flatten, fold, matchRange, type ComboboxOptions } from './combobox-search'

function atEnd(input: HTMLInputElement) {
  return input.selectionStart === input.value.length && input.selectionEnd === input.value.length
}

export function useAssistedSearch({
  results, busy, listId, open, query, autoComplete, editing, text, choose, toggle, edit, restore,
  segment, candidate: customValue,
}: {
  results: ComboboxOptions
  segment?: boolean
  candidate?: string
  busy?: boolean
  listId: string
  open: boolean
  query: string
  autoComplete: boolean
  editing: boolean
  text: string
  choose: (value: string) => void
  toggle: (open: boolean) => void
  edit: (text: string, acceptedValue?: string) => void
  restore: () => void
}) {
  const [cursor, setCursor] = useState<string>()
  const [composing, setComposing] = useState(false)
  const [end, setEnd] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const items = useMemo(() => flatten(results), [results])
  const enabled = useMemo(() => busy ? [] : items.filter(item => item.value && !item.disabled), [busy, items])
  const ids = useMemo(() => new Map(items.map((item, index) => [item, listId + '-' + index])), [items, listId])
  const active = open ? enabled.find(item => item.value === cursor) : undefined
  const activeId = active && ids.get(active)
  const needle = fold(query)
  const candidate = autoComplete && open && end && !scrolled && !composing && needle
    ? active ?? enabled.find(item => fold(item.label).startsWith(needle)) : undefined
  const match = candidate && matchRange(candidate.label, needle)
  const suffix = candidate && match?.start === 0 ? candidate.label.slice(match.end) : ''
  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (composing || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    switch (event.key) {
      case 'Escape':
        if (open || editing) {
          event.preventDefault()
          restore()
        }
        break
      case 'ArrowRight':
        if (candidate && suffix && atEnd(event.currentTarget)) {
          event.preventDefault()
          edit(candidate.label, candidate.value)
        }
        break
      case 'Enter':
        if (open || editing) {
          event.preventDefault()
          const match = segment && editing && enabled.length === 1 ? enabled[0].value : undefined
          const next = active?.value ?? customValue ?? match
          if (next && !event.repeat) choose(next)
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

  function highlight(label: string) {
    const range = matchRange(label, fold(query.trim()))
    if (!range) return label
    return <>{label.slice(0, range.start)}<strong>{label.slice(range.start, range.end)}</strong>{label.slice(range.end)}</>
  }

  const inputEvents: InputHTMLAttributes<HTMLInputElement> = {
    onKeyDown: navigate,
    onClick: () => toggle(true),
    onCompositionStart: () => setComposing(true),
    onCompositionEnd: () => setComposing(false),
    onSelect: event => setEnd(atEnd(event.currentTarget)),
    onScroll: event => setScrolled(event.currentTarget.scrollLeft !== 0),
    onChange: event => {
      setEnd(atEnd(event.currentTarget))
      edit(event.currentTarget.value)
    },
  }
  const completion = suffix && <span className="text-input-line combobox-completion" aria-hidden="true">
    <span><span>{text}</span><span className="combobox-suggestion">{suffix}</span></span>
  </span>
  const suggestion = suffix && candidate ? 'Suggerimento ' + candidate.label + '. Freccia destra per completare.' : ''
  return { items, enabled, ids, active, activeId, highlight, inputEvents, completion, suggestion, setComposing, setCursor }
}
