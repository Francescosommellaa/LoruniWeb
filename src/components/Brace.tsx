import type { ComponentProps, ReactNode } from 'react'
import './Brace.css'

export function Brace({ label, surface = 'light', children, direct, className, ...region }: {
  label: string
  surface?: 'light' | 'dark'
  children: ReactNode
  /** Keep items directly inside the scrollable region for layouts with their own spacing. */
  direct?: boolean
} & Pick<ComponentProps<'div'>, 'id' | 'ref' | 'style' | 'className'>) {
  return (
    <div {...region} className={['brace', !direct && 'brace-window', className].filter(Boolean).join(' ')} data-surface={surface} tabIndex={0} role="region" aria-label={label}>
      {direct ? children : <div>{children}</div>}
    </div>
  )
}
