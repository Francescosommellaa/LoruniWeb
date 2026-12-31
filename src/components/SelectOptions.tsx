import { useLayoutEffect, useRef, type PointerEvent, type ReactElement, type ReactNode } from 'react'
import { LockKeyhole, Plus } from 'lucide-react'
import { Shaker } from './Shaker'
import { nearestChoice } from './select-motion'

export type SelectOption = {
  value: string
  label: string
  icon?: ReactElement
  disabled?: boolean
}
export type SelectGroup = { label: string, options: readonly SelectOption[] }

function align(marker: HTMLElement, row: HTMLElement) {
  marker.style.height = row.offsetHeight + 'px'
  marker.style.transform = 'translateY(' + row.offsetTop + 'px)'
}

// The list scrolls as a unit. Measure layout, never the animated popover transform.
export function SelectItems({ activeId, open, children }: {
  activeId?: string
  open: boolean
  children: ReactNode
}) {
  const band = useRef<HTMLSpanElement>(null)
  const target = useRef<HTMLElement | null>(null)
  const pointer = useRef(false)
  const exit = useRef<Animation[] | null>(null)

  function hide() {
    exit.current = null
    target.current = null
    const marker = band.current
    if (marker) {
      marker.hidden = true
      marker.style.removeProperty('opacity')
    }
  }

  function leave() {
    const marker = band.current
    const row = target.current
    if (!pointer.current || !marker || !row || exit.current) return
    const choice = nearestChoice(marker.parentElement!, row)
    if (choice) align(marker, choice)
    else marker.style.opacity = '0'

    // Let CSS reverse from the current frame on re-entry. A superseded exit
    // must never hide the new hover, even when it returns to the same row.
    const motion = marker.getAnimations().filter(a =>
      a instanceof CSSTransition && (choice ? a.transitionProperty !== 'opacity' : a.transitionProperty === 'opacity'))
    if (!motion.length) return hide()
    exit.current = motion
    void Promise.allSettled(motion.map(a => a.finished)).then(() => {
      if (exit.current === motion) hide()
    })
  }

  function show(row: HTMLElement | null, mouse: boolean) {
    pointer.current = mouse
    if (!row) return mouse ? leave() : hide()
    if (row === target.current && !exit.current) return
    exit.current = null
    target.current = row
    place()
  }

  function place() {
    const marker = band.current
    if (!marker || exit.current) return
    const row = target.current
    if (!row || !row.isConnected || row.matches('[aria-disabled="true"]')) return hide()
    const list = marker.parentElement!
    const style = getComputedStyle(list)
    marker.style.removeProperty('opacity')
    marker.style.left = style.paddingLeft
    marker.style.right = style.paddingRight
    if (marker.hidden) {
      const nearest = nearestChoice(list, row)
      marker.toggleAttribute('data-appear', !nearest)
      marker.hidden = false
      if (nearest && nearest !== row) {
        align(marker, nearest)
        // Establish the starting box before the first transition from display:none.
        void marker.offsetHeight
      }
    }
    align(marker, row)
  }

  useLayoutEffect(() => {
    show(open && activeId ? document.getElementById(activeId) : null, false)
  }, [open, activeId])

  useLayoutEffect(() => {
    if (!open) return
    const list = band.current!.parentElement!
    list.querySelector('.select-confirm')?.remove()
    const observer = new ResizeObserver(place)
    observer.observe(list)
    return () => observer.disconnect()
  }, [open])

  function follow(event: PointerEvent) {
    if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
    show(event.target.closest<HTMLElement>('[role="option"]:not([aria-disabled="true"])'), true)
  }

  return <div className="select-items select-options" onPointerMove={follow}
    onPointerOver={event => { if (pointer.current) follow(event) }}
    onPointerLeave={leave} onPointerCancel={leave}>
    <span ref={band} className="select-highlight" aria-hidden="true" hidden />
    {children}
  </div>
}

export function SelectIcon({ icon, busy, editable }: {
  icon?: ReactElement
  busy?: boolean
  editable?: boolean
}) {
  if (!busy && !icon) return null
  return <span className={editable ? 'text-input-start' : undefined} aria-hidden="true">
    {busy ? <Shaker decorative /> : icon}
  </span>
}

export function SelectOptions({ options, selected, active, ids, choose, message, renderLabel }: {
  options: readonly (SelectOption | SelectGroup)[]
  selected?: SelectOption | ReadonlySet<string>
  active?: SelectOption
  ids: Map<SelectOption, string>
  choose: (value: string) => void
  message: string
  renderLabel?: (label: string) => ReactNode
}) {
  const multiple = selected && !('value' in selected)
  function option(item: SelectOption) {
    const checked = multiple ? selected.has(item.value) : selected?.value === item.value
    return <div key={item.value} id={ids.get(item)} role="option" aria-selected={checked}
      aria-label={renderLabel ? item.label : undefined}
      aria-disabled={item.disabled || undefined} data-current={active === item || undefined}
      onClick={() => { if (!item.disabled) choose(item.value) }}>
      {item.icon && <span aria-hidden="true">{item.icon}</span>}
      <span className="select-label">{renderLabel ? renderLabel(item.label) : item.label}</span>
      {multiple && (item.disabled
        ? checked && <LockKeyhole className="multiselect-lock" aria-hidden="true" />
        : <Plus className="multiselect-sign" aria-hidden="true" />)}
    </div>
  }

  return message ? <div className="floating-caption" aria-hidden="true">{message}</div> :
    options.map(item => 'options' in item ?
      <div key={item.label} role="group" aria-label={item.label}>
        <div className="floating-caption" aria-hidden="true">{item.label}</div>
        {item.options.map(option)}
      </div> : option(item))
}
