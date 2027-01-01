import { repeatOnEntry } from '../motion/runtime'
import type { CSSProperties, ReactNode } from 'react'
import { Shimmer } from '../motion/Cycles'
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

export function Skeleton({
  children, loading = children == null, width, height, shape = 'rounded', animated = true,
}: SkeletonProps) {
  const smoke = loading && animated
  return (
    <span className="loruni-skeleton" data-shape={shape} style={{ width, height }}
      inert={loading} aria-hidden={loading || undefined}>
      <span>{children}</span>
      {smoke && <Shimmer play={repeatOnEntry} />}
    </span>
  )
}
