import { useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { Button, type ButtonProps, type ButtonSize } from './Button'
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
  dismissible?: boolean
  visible?: boolean
  onDismiss?: () => void
}

const light = typeof window !== 'undefined' && window.matchMedia(
  '(any-hover: hover) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
)

function watchLight(face: HTMLDivElement) {
  if (!light) return
  const reset = () => { delete face.dataset.lit }
  light.addEventListener('change', reset)
  return () => light.removeEventListener('change', reset)
}

function illuminate({ pointerType, currentTarget, clientX, clientY }: PointerEvent<HTMLDivElement>) {
  if (pointerType === 'touch' || !light || !light.matches) return
  const { left, top } = currentTarget.getBoundingClientRect()
  currentTarget.style.setProperty('--banner-x', (clientX - left) + 'px')
  currentTarget.style.setProperty('--banner-y', (clientY - top) + 'px')
  currentTarget.dataset.lit = ''
}

function dim({ currentTarget }: PointerEvent<HTMLDivElement>) {
  delete currentTarget.dataset.lit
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
  title, description, icon: Icon, size = 'medium', action, dismissible, visible, onDismiss,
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
    <div className="loruni-banner" ref={root} inert={!open} role="note" aria-labelledby={name}>
      <div className="banner-clip">
        <div className="banner-face" data-size={size} data-surface="dark"
          ref={watchLight} onPointerEnter={illuminate} onPointerMove={illuminate} onPointerLeave={dim} onPointerCancel={dim}>
          <div className="banner-message">
            {Icon && <Icon aria-hidden="true" className="banner-icon" />}
            <div className="banner-copy">
              <strong className="banner-title" id={name}>{title}</strong>
              {description && <span className="banner-description">{description}</span>}
            </div>
          </div>
          {(action || dismissible) && <div className="banner-actions dark-controls">
            {action && (action.href !== undefined
              ? <BannerDestination {...action} />
              : <Button size={size} variant="secondary" onClick={action.onClick} disabled={action.disabled}
                  loading={action.loading} confirmed={action.confirmed}>{action.label}</Button>)}
            {dismissible && <ActionButton action="close" variant="ghost" size={size}
              aria-label="Chiudi banner" onClose={() => {
                if (visible === undefined) setDismissed(true)
                onDismiss?.()
              }} />}
          </div>}
        </div>
      </div>
    </div>
  )
}
