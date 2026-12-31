import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { Button, type ButtonProps, type ButtonSize } from './Button'
import { IconCircle } from './IconCircle'
import { Link, type LinkProps } from './Link'
import { NavigationLink } from './NavigationLink'
import './Banner.css'

type BannerAction = { label: string, disabled?: boolean } & (
  | { href: string, onClick?: never } & Pick<LinkProps, 'target' | 'rel'>
  | { href?: never, onClick: NonNullable<ButtonProps['onClick']> } & Pick<ButtonProps, 'loading' | 'confirmed'>
)

export type BannerProps = {
  title: string
  description?: string
  icon?: LucideIcon
  size?: ButtonSize
  action?: BannerAction
  disabled?: boolean
  dismissible?: boolean
  visible?: boolean
  onDismiss?: () => void
}

function BannerDestination({ href, target, rel, disabled, label }: BannerAction & { href: string }) {
  const origin = globalThis.location?.origin ?? 'https://loruni.it'
  const destination = new URL(href, globalThis.document?.baseURI ?? origin)
  const attributes = { href, target, rel, disabled }
  return destination.origin === origin
    ? <NavigationLink {...attributes} scia="underlined">{label}</NavigationLink>
    : <Link {...attributes} underlined>{label}</Link>
}

export function Banner({
  title, description, icon, size = 'medium', action, disabled, dismissible, visible, onDismiss,
}: BannerProps) {
  const name = useId()
  const root = useRef<HTMLDivElement>(null)
  const [dismissed, setDismissed] = useState(false)
  const open = visible ?? !dismissed
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)

  useLayoutEffect(() => {
    const node = root.current
    if (!node || open) return
    // CSS owns reversal. A live preference change cancels the transition.
    const fade = node.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
    const remove = () => setMounted(false)
    if (!fade) return remove()
    fade.addEventListener('finish', remove)
    fade.addEventListener('cancel', remove)
    return () => {
      fade.removeEventListener('finish', remove)
      fade.removeEventListener('cancel', remove)
    }
  }, [open])

  if (!title.trim()) throw Error('Banner richiede un titolo')
  if (action && !action.label.trim()) throw Error('L’azione del Banner richiede un testo')
  if (!mounted) return null
  return (
    <div className="loruni-banner" ref={root} inert={!open} role="note" aria-labelledby={name}
      aria-disabled={disabled || undefined}>
      <div className="banner-clip">
        <div className="banner-face material-base" data-size={size}>
          <div className="banner-copy">
            {icon && <span className="banner-icon"><IconCircle icon={icon} size={size} /></span>}
            <strong className="banner-title" id={name}>{title}</strong>
            {description && <span className="banner-description">{description}</span>}
          </div>
          {(action || dismissible) && <div className="banner-actions">
            {action && (action.href !== undefined
              ? <BannerDestination {...action} disabled={disabled || action.disabled} />
              : <Button size={size} variant="outline" onClick={action.onClick} disabled={disabled || action.disabled}
                  loading={!disabled && action.loading} confirmed={!disabled && action.confirmed}>{action.label}</Button>)}
            {dismissible && <ActionButton action="close" variant="ghost" size={size}
              disabled={disabled} aria-label="Chiudi banner" onClose={() => {
                if (visible === undefined) setDismissed(true)
                onDismiss?.()
              }} />}
          </div>}
        </div>
      </div>
    </div>
  )
}
