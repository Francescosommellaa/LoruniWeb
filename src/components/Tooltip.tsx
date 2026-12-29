import { cloneElement, useId, useLayoutEffect, useRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react'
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
  const buttons = document.querySelectorAll('button, [role="button"], input:is([type="button"], [type="submit"], [type="reset"]), a[href]')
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

function bindTooltip(tip: HTMLElement, delay: number) {
  const anchor = tip.parentElement!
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
    if (tip.matches(':popover-open')) return
    document.querySelector<HTMLElement>('.loruni-tooltip:popover-open')?.hidePopover()
    const reversing = tip.getAnimations().some(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
    if (!reversing) tip.setAttribute('data-measuring', '')
    tip.showPopover()
    const update = () => {
      const box = anchor.getBoundingClientRect()
      if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) close()
      else position(box, tip)
    }
    const observer = new ResizeObserver(update)
    observer.observe(anchor)
    observer.observe(tip)
    const events = new AbortController()
    const { signal } = events
    tip.addEventListener('beforetoggle', () => {
      focused = false
      touched = false
      tip.removeAttribute('data-shown')
      observer.disconnect()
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
      if (!anchor.contains(event.target as Node)) close()
    }, { capture: true, signal })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault()
        close()
      }
    }, { capture: true, signal })
  }

  const events = new AbortController()
  const { signal } = events
  anchor.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch' || !matchMedia('(any-hover: hover)').matches) return
    hovered = true
    window.clearTimeout(timer)
    if (tip.matches(':popover-open')) return
    if (delay > 0) timer = window.setTimeout(show, delay)
    else show()
  }, { signal })
  anchor.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return
    hovered = false
    window.clearTimeout(timer)
    if (!focused && !touched) timer = window.setTimeout(close, 100)
  }, { signal })
  anchor.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && !tip.contains(event.target as Node)) {
      if (touched) close()
      else {
        touched = true
        show()
      }
    }
  }, { signal })
  anchor.addEventListener('focusin', event => {
    focused = (event.target as Element).matches(':focus-visible')
    if (focused) show()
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

export function Tooltip({ trigger, children, delay = 150,
  arrow = true, textAlign = 'center', variant }: TooltipProps) {
  const id = useId()
  const panel = useRef<HTMLSpanElement>(null)
  const Icon = variant && icons[variant]

  useLayoutEffect(() => bindTooltip(panel.current!, delay), [delay])

  return (
    <span className="tooltip-anchor">
      {cloneElement(trigger, {
        'aria-describedby': [trigger.props['aria-describedby'], id].filter(Boolean).join(' '),
        title: '',
      })}
      <span ref={panel} id={id} role="tooltip" popover="manual" className="loruni-tooltip material-tooltip"
        data-arrow={arrow || undefined} data-variant={variant} style={{ textAlign }}>
        {Icon && <Icon aria-hidden="true" />}
        <span>{children}</span>
      </span>
    </span>
  )
}
