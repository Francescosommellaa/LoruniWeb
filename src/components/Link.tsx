import type { ComponentPropsWithRef } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ControlSurface } from './ControlSurface'
import { Scia } from './Scia'
import './Link.css'

type Anchor = ComponentPropsWithRef<'a'>
export type LinkProps = Omit<Anchor, 'children' | 'role' | 'aria-disabled' | 'aria-pressed' | 'onClick' | 'onClickCapture'> & {
  href: string
  /** Existing filled navigation surfaces on the landing. */
  surface?: 'primary' | 'secondary'
  underlined?: boolean
} & (
  | { children: string, icon?: LucideIcon, iconPosition?: 'start' | 'end' }
  | { children?: never, icon: LucideIcon, iconPosition: 'only', 'aria-label': string }
)

export function Link({
  children, icon: Icon, iconPosition = 'end', surface, underlined, className = '', href, ...anchor
}: LinkProps) {
  const icon = Icon && <Icon aria-hidden="true" />
  const label = children ? <Scia underlined={underlined}>{children}</Scia> : undefined
  return (
    <a {...anchor} href={href}
      className={['loruni-link', surface && 'control-surface', className].filter(Boolean).join(' ')}
      data-variant={surface} data-size={surface && 'large'} data-icon-only={iconPosition === 'only' || undefined}>
      {surface
        ? <ControlSurface wave icon={icon} iconPosition={iconPosition}>{label}</ControlSurface>
        : <>{iconPosition === 'start' && icon}{label}{iconPosition !== 'start' && icon}</>}
    </a>
  )
}
