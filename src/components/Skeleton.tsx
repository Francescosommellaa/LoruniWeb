import type { CSSProperties, ReactNode } from 'react'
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
  return (
    <span className="loruni-skeleton" data-shape={shape} style={{ width, height }}
      inert={loading} aria-hidden={loading || undefined} data-animated={loading && animated ? true : undefined}>
      {children != null && <span>{children}</span>}
    </span>
  )
}
