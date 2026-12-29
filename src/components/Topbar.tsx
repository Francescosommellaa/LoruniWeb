import type { ReactNode } from 'react'
import './Topbar.css'

export type TopbarProps = {
  identity: ReactNode
  navigation?: ReactNode
  actions?: ReactNode
  className?: string
}

export function Topbar({ identity, navigation, actions, className }: TopbarProps) {
  return (
    <header className={['loruni-topbar', className].filter(Boolean).join(' ')}>
      <div className="topbar-identity">{identity}</div>
      {navigation && <div className="topbar-navigation">{navigation}</div>}
      {actions && <div className="topbar-actions">{actions}</div>}
    </header>
  )
}
