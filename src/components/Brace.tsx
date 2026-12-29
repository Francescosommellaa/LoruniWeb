import type { ReactNode } from 'react'
import './Brace.css'

export function Brace({ label, surface = 'light', children }: {
  label: string
  surface?: 'light' | 'dark'
  children: ReactNode
}) {
  return (
    <div className="brace brace-window" data-surface={surface} tabIndex={0} role="region" aria-label={label}>
      <div>{children}</div>
    </div>
  )
}
