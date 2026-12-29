import type { CSSProperties, ReactNode } from 'react'
import { Vapor } from './Vapor'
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

// A preference change ends this run. Only a new loading state can start another.
function startSmoke(node: HTMLSpanElement | null) {
  if (!node) return
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
  if (!motion.matches) return
  node.dataset.animated = 'true'
  const stop = () => { delete node.dataset.animated }
  motion.addEventListener('change', stop, { once: true })
  return () => {
    motion.removeEventListener('change', stop)
    stop()
  }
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
