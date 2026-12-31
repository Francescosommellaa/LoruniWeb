import type { CSSProperties, ReactNode } from 'react'
import { Vapor } from './Vapor'
import { followSmoke } from './skeleton-smoke'
import '../styles/materials.css'
import './Skeleton.css'

export type SkeletonProps = {
  children?: ReactNode
  loading?: boolean
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  shape?: 'rounded' | 'pill' | 'squared'
  animated?: boolean
}

// Repeat only the CSS animation created at mount. A media query can cancel it
// and switch back before the browser delivers a single change event.
function startSmoke(node: HTMLSpanElement | null) {
  if (!node) return
  const layer = node.querySelector<SVGSVGElement>(':scope > .skeleton-smoke')!
  const [flow] = layer.getAnimations()
  flow?.effect?.updateTiming({ iterations: Infinity })
  // The explicit timing above takes precedence for this instance only.
  layer.style.animationIterationCount = '0'
  if (flow) return followSmoke(layer, flow)
}

export function Skeleton({
  children, loading = children == null, width, height, shape = 'rounded', animated = true,
}: SkeletonProps) {
  const smoke = loading && animated
  return (
    <span className="loruni-skeleton" data-shape={shape} style={{ width, height }}
      inert={loading} aria-hidden={loading || undefined} ref={smoke ? startSmoke : undefined}>
      <span>{children}</span>
      {smoke && <Vapor className="skeleton-smoke" tinted />}
    </span>
  )
}
