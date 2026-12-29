import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Button, type ButtonProps } from './Button'
import { prepareSelect, positionSelect } from './select-position'
import '../styles/floating-menu.css'
import './Select.css'
import './Brace.css'
import './ActionButton.css'

export type Command = { label: string, onSelect: () => void, disabled?: boolean }

type Options = Pick<ButtonProps, 'ref' | 'disabled' | 'loading' | 'aria-disabled'> & {
  'aria-label': string
  items: readonly Command[]
  anchor?: RefObject<HTMLElement | null>
  alignEnd?: boolean
}

export function useActionMenu({ items, ref, anchor, alignEnd, ...common }: Options) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const fromEnd = useRef(false)
  const blocked = common.disabled || common.loading || String(common['aria-disabled']) === 'true'
  useImperativeHandle(ref, () => trigger.current!, [])
  useLayoutEffect(() => {
    if (!open) return
    const menu = popup.current!
    if (blocked) return menu.hidePopover()
    return positionSelect(anchor?.current ?? trigger.current!, menu, alignEnd)
  }, [open, blocked, anchor, alignEnd])

  function focusItem(menu: HTMLDivElement) {
    const available = menu.querySelectorAll('button:enabled')
    const first = available[fromEnd.current ? available.length - 1 : 0]
    if (first instanceof HTMLElement) first.focus({ preventScroll: true })
    fromEnd.current = false
  }

  function close() {
    popup.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  const control: Pick<ButtonProps, 'ref' | 'popoverTarget' | 'aria-expanded' | 'aria-controls' | 'onBlur' | 'onKeyDown'> = {
    ref: trigger,
    popoverTarget: id, 'aria-expanded': open, 'aria-controls': id,
    onBlur: event => {
      if (event.relatedTarget && !popup.current?.contains(event.relatedTarget)) popup.current?.hidePopover()
    },
    onKeyDown: event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      fromEnd.current = event.key === 'ArrowUp'
      if (open) focusItem(popup.current!)
      else event.currentTarget.click()
    },
  }
  const panel = (
    <div id={id} ref={popup} role="group" aria-label={common['aria-label']} popover="auto"
      className="select-menu floating-menu brace action-popup" data-surface="light"
      inert={!open} aria-hidden={!open}
      onBeforeToggle={event => {
        const opening = event.newState === 'open'
        if (opening) prepareSelect(anchor?.current ?? trigger.current!, event.currentTarget, alignEnd)
        setOpen(opening)
      }}
      onToggle={event => {
        if (event.newState === 'open') focusItem(event.currentTarget)
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (next && next !== trigger.current && !event.currentTarget.contains(next)) event.currentTarget.hidePopover()
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault()
          close()
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault()
          const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
          const index = options.findIndex(item => item === document.activeElement)
          const step = event.key === 'ArrowUp' ? -1 : 1
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
            : (index + step + options.length) % options.length
          options[next]?.focus()
        }
      }}>
      <div className="select-items action-options">
        {items.map(item => <Button key={item.label} variant="ghost" size="large" fullWidth disabled={item.disabled}
          onClick={() => {
            close()
            item.onSelect()
          }}>{item.label}</Button>)}
      </div>
    </div>
  )
  return { control, panel, open }
}
