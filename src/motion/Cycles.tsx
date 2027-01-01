import { useCallback } from 'react'
import { Vapor } from '../components/Vapor'
import { followSmoke } from './skeleton-smoke'
import type { repeatOnEntry } from './runtime'

type CycleProps = { play: typeof repeatOnEntry }

// Attach to the painted layer. A re-render must not start another cycle.
export function Pulse({ play, className = '' }: CycleProps & { className?: string }) {
  const start = useCallback((layer: HTMLSpanElement | null) => {
    if (layer) play(layer)
  }, [play])
  return <span className={'motion-pulse ' + className} aria-hidden="true" ref={start} />
}

export function Shimmer({ play }: CycleProps) {
  const start = useCallback((layer: SVGSVGElement | null) => {
    if (!layer) return
    const flow = play(layer)
    if (flow) return followSmoke(layer, flow)
  }, [play])
  return <Vapor className="skeleton-smoke motion-shimmer" tinted ref={start} />
}
