import { useId, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from './Button'
import { Chevron } from './Chevron'
import { MultiSelect } from './MultiSelect'
import { SelectItems, SelectOptions } from './SelectOptions'
import { prepareSelection } from '../motion/selection'
import { Input } from './Input'
import { search, type ComboboxOption } from './combobox-search'
import { positionSelect, prepareSelect, revealOption } from './select-position'
import { useAssistedSearch } from './useAssistedSearch'
import './Combobox.css'
import './NestedSelect.css'

type Named = { key: string, label: string }
export type NestedSelectGroup = Named & { options: readonly ComboboxOption[] } & (
  | { multiple?: false, value?: string, emptyLabel?: string, onValueChange: (value: string) => void }
  | { multiple: true, value: readonly string[], minSelected?: number, onValueChange: (value: string[]) => void }
)
type Toggle = Named & { checked: boolean, description?: string, onCheckedChange: (checked: boolean) => void }

export type NestedSelectProps = {
  label: string
  surface?: 'light' | 'dark'
  ref?: RefObject<HTMLButtonElement | null>
} & (
  | { groups: readonly (NestedSelectGroup | Toggle)[], icon?: ReactElement, searchLabel?: string, backLabel?: string }
  | { group: NestedSelectGroup }
)

function detailFor(entry: NestedSelectGroup | Toggle) {
  if ('checked' in entry) return entry.description
  const keys = new Set(entry.multiple ? entry.value : [entry.value])
  return entry.options.filter(option => keys.has(option.value)).map(option => option.label).join(', ')
}

export function NestedSelect({ surface = 'light', label: caption, ref, ...props }: NestedSelectProps) {
  const edit = 'group' in props ? props.group : undefined
  const groups = 'groups' in props ? props.groups : []
  const { icon, searchLabel = 'Cerca un gruppo', backLabel = 'Torna ai gruppi' } = 'groups' in props ? props : {}
  const local = useRef<HTMLButtonElement>(null)
  const trigger = ref ?? local
  const menu = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const listId = id + '-list'
  const [open, setOpen] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [session, setSession] = useState(0)
  const [step, setStep] = useState<string>()
  const [query, setQuery] = useState('')
  const choice = edit ?? groups.find((entry): entry is NestedSelectGroup => entry.key === step && 'options' in entry)
  const label = choice?.label ?? searchLabel
  // Use local option IDs so that the empty choice cannot collide with a caller's value.
  const options = choice && !choice.multiple ? [
    ...(choice.emptyLabel ? [{ value: '', label: choice.emptyLabel }] : []),
    ...choice.options,
  ] : []
  const rows = choice ? options.map((item, index) => ({ ...item, value: String(index) }))
    : groups.map(entry => ({ value: entry.key, label: entry.label }))
  const results = search(rows, query)
  const selected = choice ? rows[options.findIndex(item => item.value === (choice.value ?? ''))] : undefined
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
      if (choice.multiple) return
      const item = options[Number(key)]
      if (!item || item.disabled) return
      prepareSelection(ids.get(rows[Number(key)]))
      close()
      choice.onValueChange(item.value)
      return
    }
    const entry = groups.find(item => item.key === key)
    if (!entry) return
    if ('checked' in entry) {
      close()
      entry.onCheckedChange(!entry.checked)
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
    if (open && list.current) revealOption(list.current, activeId)
  }, [open, activeId, step, query])

  function panel(field: ReactElement, options: ReactElement) {
    return <div className="filter-panel" data-nested={!!step || undefined}>
      <div className="filter-search">
        {!edit && <Button className="filter-back" size="large" variant="secondary" icon={<ArrowLeft />} iconPosition="only"
          inert={!step} aria-label={backLabel} onClick={back} />}
        {field}
      </div>
      {options}
    </div>
  }

  const searchField = <Input surface={surface} {...inputEvents} type="text" size="large" label={label} ref={input}
    role="combobox" value={query} clearable autoComplete="off" placeholder={choice ? 'Cerca un valore' : 'Cerca per nome'}
    aria-expanded={open} aria-controls={listId} aria-activedescendant={activeId} aria-autocomplete="list" />
  const optionsList = <>
    {/* Replace the scroll window with its level so a stationary pointer never hovers an empty rail. */}
    <div key={step} id={listId} className="brace brace-window" data-surface={surface} ref={list} role="listbox"
      aria-label={label} onMouseDown={event => event.preventDefault()}>
      <SelectItems open={open} activeId={activeId}>
        {choice ? <SelectOptions options={results} {...{ ids, active, selected, choose }} message=""
          renderLabel={highlight} /> : items.map(item => {
          const entry = groups.find(group => group.key === item.value)!
          const toggle = 'checked' in entry
          const detail = detailFor(entry)
          return <div key={item.value} id={ids.get(item)} role="option" aria-label={item.label}
            aria-description={detail} aria-selected={toggle ? entry.checked : undefined}
            data-current={active === item || undefined}
            onClick={() => choose(item.value)}>
            <span className="select-label">{highlight(item.label)}
              {detail && <small>{detail}</small>}
            </span>
            {!toggle && <Chevron direction="right" />}
          </div>
        })}
      </SelectItems>
    </div>
    <span className={message ? 'floating-caption' : 'select-info'} role="status">
      {message || (items.length === 1 ? '1 risultato' : items.length + ' risultati')}
    </span>
  </>

  // Keep the native invoker for outside clicks, but prepare the first frame and
  // transfer focus together, including when a closing popover is reopened.
  return <>
    <Button ref={trigger} popoverTarget={id} aria-haspopup="dialog" aria-controls={id} aria-expanded={open}
      variant={edit ? 'secondary' : 'outline'} data-chevron={icon ? undefined : 'down'}
      icon={icon ?? <Chevron direction="down" />} iconPosition={icon ? 'start' : 'end'}
      onMouseDown={event => { if (open) event.preventDefault() }}
      onClick={event => {
        event.preventDefault()
        if (open) close()
        else {
          setKeyboard(event.detail === 0)
          if (edit?.multiple) setSession(n => n + 1)
          go()
          setOpen(true)
        }
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowDown' && !open) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}>{caption}</Button>
    <div id={id} ref={menu} className="select-menu floating-menu combobox-menu filter-menu" popover="auto"
      role="dialog" aria-label={caption} data-surface={surface} inert={!open} aria-hidden={!open}
      data-pointer={!keyboard || undefined}
      onPointerDownCapture={() => setKeyboard(false)}
      onKeyDownCapture={event => {
        if (['Tab', 'ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) setKeyboard(true)
      }}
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
      {choice?.multiple ? <MultiSelect key={session} surface={surface} label={label} ref={input} open={open}
        options={choice.options} placeholder="Cerca un valore" value={choice.value}
        minSelected={choice.minSelected} onOpenChange={next => { if (!next) back() }}
        onValueChange={choice.onValueChange}
        renderInline={panel} /> : panel(searchField, optionsList)}
    </div>
  </>
}
