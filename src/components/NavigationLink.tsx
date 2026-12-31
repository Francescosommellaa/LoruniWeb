import { useContext, useSyncExternalStore, type ReactElement } from 'react'
import type { LucideIcon } from 'lucide-react'
import { anchorAttributes, FieldsetDisabled, type NavigationAnchorProps } from './control-contract'
import { ControlSurface, type ControlSize, type ControlVariant } from './ControlSurface'
import { Scia, SciaContent } from './Scia'
import { ControlHint } from './ControlHint'
import './NavigationLink.css'

type Surface = Exclude<ControlVariant, 'outline'>
type AccessibleName = { 'aria-label': string } | { 'aria-labelledby': string }

export type NavigationLinkProps = NavigationAnchorProps & (
  | { matchLocation: true, 'aria-current'?: never }
  | { matchLocation?: never, 'aria-current'?: 'page' | 'true' }
) & {
  'data-sample'?: 'default' | 'hover' | 'active' | 'focus'
  size?: ControlSize
  fullWidth?: boolean
} & (
  | { scia: 'plain' | 'underlined', children: string, icon?: LucideIcon, iconPosition?: 'start' | 'end',
      surface?: never, size?: never, fullWidth?: never, matchLocation?: never, 'aria-current'?: never }
  | { children: string, scia?: never, surface?: Surface, icon?: LucideIcon, iconPosition?: 'start' | 'end' }
  | { children: (string | ReactElement)[], scia?: never, surface?: never, size?: never, icon?: never, iconPosition?: never }
  | ({ children?: never, scia?: never, surface?: Surface, icon: LucideIcon, iconPosition?: 'only' } & AccessibleName)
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
  const { className, matchLocation, scia, children, icon: Icon, surface, size, fullWidth,
    iconPosition = children == null ? 'only' : 'end', 'aria-current': current, ...anchor } = props
  const disabled = useContext(FieldsetDisabled) || props.disabled
  const attributes = anchorAttributes('NavigationLink', props, children, { ...anchor, disabled })
  const track = matchLocation && !disabled
  const matches = useSyncExternalStore(track ? subscribe : managed,
    () => !!track && new URL(props.href, document.baseURI).href === location.href, () => false)
  if ((children == null || typeof children === 'string' && !children.trim()) &&
      !anchor['aria-label']?.trim() && !anchor['aria-labelledby']?.trim()) {
    throw new Error('NavigationLink con sola icona richiede un nome accessibile')
  }
  const icon = Icon && <Icon aria-hidden="true" />
  const control = surface || size || iconPosition === 'only'
  const controlSize = control ? size ?? (surface === 'ghost' ? 'medium' : 'large') : undefined
  const classes = ['navigation-link', scia && 'scia-anchor', controlSize && 'control-surface', className]
  const link = (
    <a key={disabled ? 'disabled' : 'available'} {...attributes} className={classes.filter(Boolean).join(' ')}
      aria-current={disabled ? undefined : matches ? 'page' : current}
      data-variant={surface} data-size={controlSize}
      data-full={fullWidth || undefined}
      data-icon-only={iconPosition === 'only' || undefined}>
      {scia && typeof children === 'string'
        ? <SciaContent icon={icon} position={iconPosition === 'start' ? 'start' : 'end'}>
            <Scia underlined={scia === 'underlined'}>{children}</Scia>
          </SciaContent>
        : controlSize
        ? <ControlSurface wave={!!surface && !disabled} icon={icon} iconPosition={iconPosition}>
            {children ? <span>{children}</span> : undefined}
          </ControlSurface>
        : <>{iconPosition === 'start' && icon}{children}{iconPosition === 'end' && icon}</>}
    </a>
  )
  return iconPosition === 'only' || attributes.title ? <ControlHint>{link}</ControlHint> : link
}
