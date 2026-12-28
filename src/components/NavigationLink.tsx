import { useSyncExternalStore, type ReactElement } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { AnchorProps } from './Link'
import type { ButtonSize, ButtonVariant } from './Button'
import { ControlSurface } from './ControlSurface'
import './NavigationLink.css'

type Surface = Extract<ButtonVariant, 'primary' | 'secondary' | 'ghost'>
type AccessibleName = { 'aria-label': string } | { 'aria-labelledby': string }

export type NavigationLinkProps = Omit<AnchorProps, 'aria-current' | 'dangerouslySetInnerHTML'> & {
  'aria-current'?: 'page' | 'true'
  size?: ButtonSize
  fullWidth?: boolean
} & (
  | { children: string, surface?: Surface, icon?: LucideIcon, iconPosition?: 'start' | 'end' }
  | { children: (string | ReactElement)[], surface?: never, size?: never, icon?: never, iconPosition?: never }
  | ({ children?: never, surface?: Surface, icon: LucideIcon, iconPosition?: 'only' } & AccessibleName)
)

// One pair of native listeners for all links without a router.
const listeners = new Set<() => void>()
function notify() {
  for (const update of listeners) update()
}

function subscribe(update: () => void) {
  listeners.add(update)
  if (listeners.size === 1) {
    window.addEventListener('hashchange', notify)
    window.addEventListener('popstate', notify)
  }
  return () => {
    listeners.delete(update)
    if (!listeners.size) {
      window.removeEventListener('hashchange', notify)
      window.removeEventListener('popstate', notify)
    }
  }
}

const managed = () => () => {}

export function NavigationLink(props: NavigationLinkProps) {
  const { href, className, children, icon: Icon, surface, size, fullWidth,
    iconPosition = children == null ? 'only' : 'end', 'aria-current': current, ...anchor } = props
  // A router can resolve aliases and parent sections, including an explicit undefined.
  const controlled = 'aria-current' in props
  const matches = useSyncExternalStore(controlled ? managed : subscribe,
    () => !controlled && new URL(href, document.baseURI).href === location.href, () => false)
  if (!href.trim() || href.trim() === '#') throw new Error('NavigationLink richiede una destinazione')
  if ((children == null || typeof children === 'string' && !children.trim()) &&
      !anchor['aria-label']?.trim() && !anchor['aria-labelledby']?.trim()) {
    throw new Error('NavigationLink con sola icona richiede un nome accessibile')
  }
  const icon = Icon && <Icon aria-hidden="true" />
  const control = surface || size || iconPosition === 'only'
  const controlSize = control ? size ?? (surface === 'ghost' ? 'medium' : 'large') : undefined
  const classes = ['navigation-link', surface && 'loruni-link', controlSize && 'control-surface', className]
  return (
    <a {...anchor} href={href} className={classes.filter(Boolean).join(' ')}
      aria-current={matches ? 'page' : current}
      data-variant={surface} data-size={controlSize}
      data-full={fullWidth || undefined}
      data-icon-only={iconPosition === 'only' || undefined}>
      {controlSize
        ? <ControlSurface wave={!!surface} icon={icon} iconPosition={iconPosition}>
            {children ? <span>{children}</span> : undefined}
          </ControlSurface>
        : <>{iconPosition === 'start' && icon}{children}{iconPosition === 'end' && icon}</>}
    </a>
  )
}
