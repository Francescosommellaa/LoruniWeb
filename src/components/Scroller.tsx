import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ActionButton } from './ActionButton'
import { scrollPosition, scrollToStep } from './action-scroll'
import './Scroller.css'

type ScrollerProps = {
  'aria-label': string
  children: ReactNode
  maxHeight?: CSSProperties['maxHeight']
} & (
  | { direction?: 'vertical' | 'horizontal', buttons?: boolean }
  | { direction: 'free', buttons?: never }
)

function horizontalWheel(event: WheelEvent) {
  if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
    event.altKey || event.shiftKey || event.deltaX || !event.deltaY) return
  const area = event.currentTarget as HTMLElement
  const unit = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? area.clientWidth
    : event.deltaMode === WheelEvent.DOM_DELTA_LINE ? parseFloat(getComputedStyle(area).fontSize) : 1
  const before = area.scrollLeft
  if (event.deltaY > 0 ? before >= area.scrollWidth - area.clientWidth : before <= 0) return
  area.scrollLeft += event.deltaY * unit
  if (area.scrollLeft !== before) event.preventDefault()
}

export function Scroller({ 'aria-label': label, children, direction = 'vertical', buttons, maxHeight }: ScrollerProps) {
  const id = useId()
  const viewport = useRef<HTMLDivElement>(null)
  const motion = useRef<AbortController | null>(null)
  const [destination, setDestination] = useState<{ start: boolean, end: boolean } | null>(null)
  const [edges, setEdges] = useState('')
  const vertical = direction === 'vertical'
  const horizontal = direction === 'horizontal'

  useLayoutEffect(() => {
    const area = viewport.current!
    const previous = { edges: undefined as string | undefined }
    function measure() {
      const current = [
        !vertical && area.scrollLeft > 0 && 'left',
        !vertical && area.scrollLeft < area.scrollWidth - area.clientWidth && 'right',
        !horizontal && area.scrollTop > 0 && 'top',
        !horizontal && area.scrollTop < area.scrollHeight - area.clientHeight && 'bottom',
      ].filter(Boolean).join(' ')
      if (current !== previous.edges) setEdges(current)
      previous.edges = current
    }
    const resize = new ResizeObserver(measure)
    resize.observe(area)
    for (const child of area.children) resize.observe(child)
    measure()
    area.addEventListener('scroll', measure)
    if (horizontal) area.addEventListener('wheel', horizontalWheel, { passive: false })
    return () => {
      resize.disconnect()
      area.removeEventListener('scroll', measure)
      area.removeEventListener('wheel', horizontalWheel)
      motion.current?.abort()
    }
  }, [children, horizontal, vertical])

  function step(sign: -1 | 1) {
    const area = viewport.current!
    const limit = vertical ? area.scrollHeight - area.clientHeight : area.scrollWidth - area.clientWidth
    const from = scrollPosition(area, vertical)
    const stops = Array.from(area.children, child => {
      const item = child as HTMLElement
      return vertical ? item.offsetTop : item.offsetLeft
    })
    const next = sign > 0 ? stops.find(x => x > from + .5) : stops.findLast(x => x < from - .5)
    const target = Math.min(next ?? (sign > 0 ? limit : 0), limit)
    const controller = scrollToStep(area, target, vertical)
    motion.current = controller
    // Allow immediate reversal even before the first scroll event.
    setDestination(controller ? { start: target === 0, end: target === limit } : null)
    controller?.signal.addEventListener('abort', () => setDestination(null), { once: true })
  }

  return (
    <div className="loruni-scroller" data-direction={direction}>
      <div className="scroller-window" data-edges={edges}>
        <div ref={viewport} className="scroller-content" id={id} role="region" aria-label={label}
          tabIndex={0} style={{ maxHeight: horizontal ? undefined : maxHeight ?? '12rem' }}>
          {children}
        </div>
      </div>
      {buttons && <div className="scroller-actions">
        <ActionButton action="left" variant="outline" rounded aria-controls={id} onStep={step}
          aria-label={`Scorri ${vertical ? 'in alto' : 'a sinistra'} · ${label}`}
          aria-disabled={destination?.start ?? !edges.includes(vertical ? 'top' : 'left')} />
        <ActionButton action="right" variant="outline" rounded aria-controls={id} onStep={step}
          aria-label={`Scorri ${vertical ? 'in basso' : 'a destra'} · ${label}`}
          aria-disabled={destination?.end ?? !edges.includes(vertical ? 'bottom' : 'right')} />
      </div>}
    </div>
  )
}
