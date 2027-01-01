import type { ReactElement } from 'react'
import './Scia.css'

/** Decorate the text only. The parent link owns the interaction. */
export function Scia({ children, underlined }: {
  children: string
  underlined?: boolean
}) {
  return <span className="scia motion-progress" data-underlined={underlined || undefined}>{children}</span>
}

export function SciaContent({ children, icon, position, inline }: {
  children: ReactElement
  icon?: ReactElement
  position: 'start' | 'end'
  inline?: boolean
}) {
  return <>
    {!inline && <span className="link-hit" aria-hidden="true" />}
    {position === 'start' && icon}
    {children}
    {position === 'end' && icon}
  </>
}
