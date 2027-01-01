import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Separatore } from './Separatore'
import { Chevron } from './Chevron'
import { CollapsePanel } from './Collapse'
import { useChevron } from '../motion/use-chevron'
import './ShowMore.css'

export type ShowMoreProps = {
  children: ReactNode
  defaultExpanded?: boolean
  borderless?: boolean
  moreLabel?: string
}

export function ShowMore({ children, defaultExpanded = false, borderless, moreLabel = 'Mostra altro' }: ShowMoreProps) {
  const id = useId()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const gesture = useChevron(expanded)
  const start = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const previous = useRef(expanded)

  useLayoutEffect(() => {
    if (previous.current === expanded) return
    previous.current = expanded
    // The continuation precedes its trigger in reading order.
    if (expanded) start.current?.focus({ preventScroll: true })
    else trigger.current?.focus()
  }, [expanded])

  return <div className="loruni-show-more">
    <CollapsePanel id={id} expanded={expanded} aria-label={moreLabel}>
      <div ref={start} tabIndex={-1}>{children}</div>
    </CollapsePanel>
    <div className="show-more-row">
      {!borderless && <Separatore />}
      <button ref={trigger} type="button" data-control-height="compact"
        aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(open => !open)}
        data-chevron="down" {...gesture}>
        {expanded ? 'Mostra meno' : moreLabel}
        <Chevron direction="down" />
      </button>
      {!borderless && <Separatore />}
    </div>
  </div>
}
