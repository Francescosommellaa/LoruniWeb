import { motion } from '../motion/runtime'
import { cloneElement, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ControlHints, type ControlHintProps } from './control-hints'
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import '../styles/materials.css'
import './Tooltip.css'

const icons = { success: CircleCheck, warning: TriangleAlert, error: CircleAlert }
type Side = 'top' | 'bottom' | 'left' | 'right'
export type TooltipProps = {
  trigger: ReactElement<HTMLAttributes<HTMLElement>>
  children: ReactNode
  delay?: number
  variant?: keyof typeof icons
  arrow?: boolean
  textAlign?: 'start' | 'center'
}

function position(box: DOMRect, tip: HTMLElement) {
  const w = tip.offsetWidth
  const h = tip.offsetHeight
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight
  const gap = parseFloat(getComputedStyle(tip).paddingInlineStart)
  const x = Math.max(gap, Math.min(box.left + (box.width - w) / 2, vw - w - gap))
  const y = Math.max(gap, Math.min(box.top + (box.height - h) / 2, vh - h - gap))
  const buttons = document.querySelectorAll('button, [role="button"], input:is([type="button"], [type="submit"], [type="reset"], [type="radio"]), a[href]')
  const obstacles = Array.from(buttons)
    .filter(node => node.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
    .map(node => node.getBoundingClientRect())
    .filter(b => b.width && b.height && b.top < vh && b.bottom > 0)
  const margin = gap / 2
  const hits = (left: number, top: number, b: DOMRect) =>
    b.right > left - margin && b.left < left + w + margin &&
    b.bottom > top - margin && b.top < top + h + margin
  const choices: [Side, number, number][] = [
    ['top', x, box.top - h - gap],
    ['bottom', x, box.bottom + gap],
    ['right', box.right + gap, y],
    ['left', box.left - w - gap, y],
  ]
  const free = choices.find(([, left, top]) => left >= gap && top >= gap &&
    left + w <= vw - gap && top + h <= vh - gap && !obstacles.some(b => hits(left, top, b)))
  let [side, left, initialTop] = free ?? choices[0]
  let top = initialTop
  // When the whole group is crowded, clear the rows above the trigger.
  if (!free) {
    for (const b of obstacles.sort((a, b) => b.bottom - a.bottom)) {
      if (hits(left, top, b)) top = b.top - h - gap
    }
    if (top < gap) {
      // At the viewport edge there may be no room above even for one line.
      side = 'bottom'
      top = box.bottom + gap
      for (const b of obstacles.sort((a, b) => a.top - b.top)) {
        if (hits(left, top, b)) top = b.bottom + gap
      }
      if (top + h > vh - gap) {
        side = 'top'
        top = Math.max(gap, initialTop)
      }
    }
  }
  const vertical = side === 'top' || side === 'bottom'
  const point = vertical ? box.left + box.width / 2 - left : box.top + box.height / 2 - top
  tip.dataset.side = side
  tip.style.left = left + 'px'
  tip.style.top = top + 'px'
  tip.style.setProperty('--tip-point', point + 'px')
}

function bindTooltip(tip: HTMLElement, delay: number, anchor = tip.parentElement!) {
  const automatic = anchor !== tip.parentElement
  const control = anchor instanceof HTMLLabelElement ? anchor.control : anchor
  const unavailable = () => !control || control.matches(':disabled, [aria-disabled="true"]:not([aria-busy], [data-confirmed])') ||
    !!anchor.closest('[inert], [hidden]') || !anchor.checkVisibility({ visibilityProperty: true }) ||
    (automatic && anchor.hasAttribute('aria-keyshortcuts') && !!anchor.innerText.trim())
  let timer: number | undefined
  let focused = false
  let hovered = false
  let touched = false

  function close() {
    window.clearTimeout(timer)
    focused = false
    if (tip.matches(':popover-open')) tip.hidePopover()
  }

  function show() {
    window.clearTimeout(timer)
    if (tip.matches(':popover-open') || unavailable()) return
    document.querySelector<HTMLElement>('.loruni-tooltip:popover-open')?.hidePopover()
    const reversing = tip.getAnimations().some(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
    if (!reversing) tip.setAttribute('data-measuring', '')
    tip.showPopover()
    const update = () => {
      const box = anchor.getBoundingClientRect()
      if (unavailable() || box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) close()
      else position(box, tip)
    }
    const observer = new ResizeObserver(update)
    observer.observe(anchor)
    observer.observe(tip)
    const state = new MutationObserver(update)
    state.observe(anchor, { attributes: true, attributeFilter: ['disabled', 'aria-disabled', 'aria-expanded'], subtree: anchor instanceof HTMLLabelElement })
    // Refit changing labels (e.g. password visibility) before the next paint.
    state.observe(tip, { characterData: true, childList: true, subtree: true })
    const events = new AbortController()
    const { signal } = events
    tip.addEventListener('beforetoggle', () => {
      focused = false
      touched = false
      tip.removeAttribute('data-shown')
      observer.disconnect()
      state.disconnect()
      events.abort()
    }, { once: true })
    update()
    // Measure the initial transform on the chosen side before entering.
    if (!reversing) {
      void tip.offsetWidth
      tip.removeAttribute('data-measuring')
    }
    if (tip.matches(':popover-open')) tip.setAttribute('data-shown', '')
    window.addEventListener('resize', update, { signal })
    document.addEventListener('scroll', update, { capture: true, signal })
    document.addEventListener('pointerdown', event => {
      if (!anchor.contains(event.target as Node) && !tip.contains(event.target as Node)) close()
    }, { capture: true, signal })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing) {
        // A hint must not consume the Escape of a dialog, menu or notification.
        if (!automatic) event.preventDefault()
        close()
      }
    }, { capture: true, signal })
  }

  const events = new AbortController()
  const { signal } = events
  function schedule() {
    window.clearTimeout(timer)
    if (delay <= 0) return show()
    const active = document.activeElement
    timer = window.setTimeout(() => {
      if (document.activeElement === active || !document.activeElement?.matches(':focus-visible')) show()
    }, delay)
  }
  function enter(event: PointerEvent) {
    if (event.pointerType === 'touch' || !matchMedia('(any-hover: hover)').matches) return
    hovered = true
    window.clearTimeout(timer)
    if (tip.matches(':popover-open')) return
    // Scrolling with Tab can put a different icon beneath a stationary pointer.
    if (document.activeElement?.matches(':focus-visible') && document.querySelector('.loruni-tooltip:popover-open')) {
      anchor.addEventListener('pointermove', schedule, { once: true, signal })
    } else schedule()
  }
  function leave(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    hovered = false
    anchor.removeEventListener('pointermove', schedule)
    window.clearTimeout(timer)
    if (!focused && !touched) timer = window.setTimeout(close, motion.tooltip.leave)
  }
  anchor.addEventListener('pointerenter', enter, { signal })
  anchor.addEventListener('pointerleave', leave, { signal })
  if (automatic) {
    tip.addEventListener('pointerenter', enter, { signal })
    tip.addEventListener('pointerleave', leave, { signal })
    anchor.addEventListener('click', () => {
      if (anchor.hasAttribute('aria-haspopup') || anchor.hasAttribute('aria-expanded')) close()
    }, { signal })
  }
  anchor.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && !tip.contains(event.target as Node) && !unavailable()) {
      if (touched) close()
      else {
        touched = true
        show()
      }
    }
  }, { signal })
  anchor.addEventListener('focusin', event => {
    // A closing popup restores focus before its trigger collapses.
    const panel = anchor.getAttribute('aria-controls')
    if (automatic && panel && event.relatedTarget instanceof Node &&
      document.getElementById(panel)?.contains(event.relatedTarget)) return
    focused = (event.target as Element).matches(':focus-visible')
    // The browser can restore focus from within hidePopover(). Finish that
    // operation before opening a hint, without waiting for the next frame.
    if (focused) queueMicrotask(() => {
      if (focused && !signal.aborted) show()
    })
  }, { signal })
  anchor.addEventListener('focusout', () => {
    focused = false
    if (!hovered) close()
  }, { signal })
  return () => {
    events.abort()
    close()
  }
}

type PanelProps = Omit<TooltipProps, 'trigger'> & { id: string, anchor?: HTMLElement }

function TooltipPanel({ id, anchor, children, delay = motion.tooltip.enter, arrow = true, textAlign = 'center', variant }: PanelProps) {
  const panel = useRef<HTMLSpanElement>(null)
  const Icon = variant && icons[variant]
  useLayoutEffect(() => bindTooltip(panel.current!, delay, anchor), [delay, anchor])
  // Portal events travel up the React tree. They belong to the hint alone,
  // including when a calendar or another popover contains the trigger.
  return <span ref={panel} id={id} role="tooltip" popover="manual" className="loruni-tooltip motion-panel motion-measured material-tooltip"
    onBeforeToggle={event => event.stopPropagation()} onToggle={event => event.stopPropagation()}
    data-arrow={arrow || undefined} data-variant={variant} style={{ textAlign }}>
    {Icon && <Icon aria-hidden="true" />}
    <span>{children}</span>
  </span>
}

// Keep the control in its original flex/grid slot and outside the tooltip.
// The visible text repeats the accessible name, so don't announce it twice.
export function ControlTooltip({ trigger, children }: ControlHintProps) {
  const id = useId()
  const ref = useRef<HTMLElement>(null)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  useImperativeHandle(trigger.props.ref, () => ref.current!, [])
  useLayoutEffect(() => { setAnchor(ref.current) }, [])
  return <>
    {cloneElement(trigger, { title: undefined, ref })}
    {anchor && createPortal(
      <TooltipPanel id={id} anchor={anchor}>{children}</TooltipPanel>,
      anchor.closest('dialog') ?? document.body,
    )}
  </>
}

export function Tooltip({ trigger, ...props }: TooltipProps) {
  const id = useId()
  return (
    <span className="tooltip-anchor">
      <ControlHints value={null}>
        {cloneElement(trigger, {
          'aria-describedby': [trigger.props['aria-describedby'], id].filter(Boolean).join(' '),
          title: undefined,
        })}
      </ControlHints>
      <TooltipPanel id={id} {...props} />
    </span>
  )
}
