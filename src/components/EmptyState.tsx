import type { ReactElement, ReactNode } from 'react'
import './EmptyState.css'

export type EmptyStateProps = {
  title: string
  description: string
  heading?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  icon?: ReactElement
  children?: ReactNode
}

export function EmptyState({ title, description, heading: Heading = 'h2', icon, children }: EmptyStateProps) {
  return (
    <div className="loruni-empty-state">
      <div className="empty-state-copy motion-rise">
        {icon && <span className="empty-state-icon" aria-hidden="true">{icon}</span>}
        <Heading className="empty-state-title">{title}</Heading>
        <p>{description}</p>
      </div>
      {children && <div className="empty-state-actions">{children}</div>}
    </div>
  )
}
