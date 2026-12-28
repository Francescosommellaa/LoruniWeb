import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { AnchorProps } from './Link'
import { ControlSurface } from './ControlSurface'
import './NavigationLink.css'

export type NavigationLinkProps = AnchorProps & (
  | { children: ReactNode, surface?: never, icon?: LucideIcon, iconPosition?: 'start' | 'end' }
  | { children: string, surface: 'ghost' | 'primary' | 'secondary', icon?: LucideIcon, iconPosition?: 'start' | 'end' }
  | { children?: never, surface: 'primary' | 'secondary', icon: LucideIcon, iconPosition: 'only', 'aria-label': string }
)

export function NavigationLink({
  href, className, children, icon: Icon, iconPosition = 'end', surface, ...anchor
}: NavigationLinkProps) {
  const icon = Icon && <Icon aria-hidden="true" />
  const classes = ['navigation-link', surface && 'loruni-link control-surface', className]
  return (
    <a {...anchor} href={href} className={classes.filter(Boolean).join(' ')}
      data-variant={surface} data-size={surface && (surface === 'ghost' ? 'medium' : 'large')}
      data-icon-only={iconPosition === 'only' || undefined}>
      {surface
        ? <ControlSurface wave icon={icon} iconPosition={iconPosition}>
            {children ? <span>{children}</span> : undefined}
          </ControlSurface>
        : <>{iconPosition === 'start' && icon}{children}{iconPosition === 'end' && icon}</>}
    </a>
  )
}
