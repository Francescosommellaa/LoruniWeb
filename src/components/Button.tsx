import { useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactElement, type Ref } from 'react'
import { Check } from 'lucide-react'
import { buttonLiquid } from './button-liquid'
import { Scia } from './Scia'
import './Button.css'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link'
export type ButtonSize = 'small' | 'medium' | 'large'

type Content =
  | { children: string, icon?: ReactElement, iconPosition?: 'start' | 'end' }
  | { children?: never, icon: ReactElement, iconPosition: 'only', 'aria-label': string }

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-busy'> & Content & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  loading?: boolean
  /** Set by the caller only when the action has succeeded. */
  confirmed?: boolean
}

function ButtonFace({ icon, iconPosition, children, wave, surface, link }: {
  icon?: ReactElement
  iconPosition?: Content['iconPosition']
  children?: string
  wave: boolean
  link?: boolean
  surface?: Ref<HTMLSpanElement>
}) {
  const glyph = icon && <span className="button-glyph" aria-hidden="true">{icon}</span>
  return <>
    {wave && <span className="button-wave" ref={surface} aria-hidden="true">
      <canvas width="1" height="1" ref={buttonLiquid} />
    </span>}
    <span className="button-content">
      {iconPosition !== 'end' && glyph}
      {iconPosition !== 'only' && (link && children
        ? <Scia className="button-label" underlined>{children}</Scia>
        : <span className="button-label">{children}</span>)}
      {iconPosition === 'end' && glyph}
    </span>
  </>
}

// Keep native fragment navigation, including keyboard activation and history.
export function ButtonAnchor({ icon, iconPosition, children, className, variant, ...props }: Content & {
  href: `#${string}`
  className: string
  variant: 'primary' | 'secondary'
}) {
  return <a {...props} className={'loruni-button ' + className} data-size="large"
    data-variant={variant} data-icon-only={iconPosition === 'only' || undefined}>
    <ButtonFace icon={icon} iconPosition={iconPosition} wave>{children}</ButtonFace>
  </a>
}

export function Button({
  variant = 'primary', size = 'medium', fullWidth, loading, disabled, confirmed,
  icon, iconPosition = 'start', children, className, type = 'button',
  onClick, onPointerDown, onPointerUp, onPointerCancel, onKeyDown, 'aria-disabled': unavailable, ...props
}: ButtonProps) {
  const blocked = loading || unavailable === true || unavailable === 'true'
  const [phase, setPhase] = useState<'contact' | 'release' | 'return'>()
  const surface = useRef<HTMLSpanElement>(null)
  const suppressedPress = useRef(false)
  const wave = variant !== 'link' && !blocked && !disabled
  const showCheck = confirmed && !blocked && !disabled
  const locked = blocked || showCheck
  const only = iconPosition === 'only'

  // Arm the return for asynchronous success too. The caller decides when
  // the check disappears, independently of the preceding press.
  if (wave && showCheck && phase !== 'return') setPhase('return')
  const gesture = showCheck ? 'confirmed' : phase

  useLayoutEffect(() => {
    if (gesture !== 'release' && gesture !== 'return') return
    // Both completion and cancellation (e.g. live reduced motion) clear the same gesture.
    const release = surface.current?.parentElement?.getAnimations().find(a =>
      a instanceof CSSAnimation && a.animationName === 'button-release')
    const finish = () => setPhase(undefined)
    if (!release) return finish()
    release.addEventListener('finish', finish)
    release.addEventListener('cancel', finish)
    return () => {
      release.removeEventListener('finish', finish)
      release.removeEventListener('cancel', finish)
    }
  }, [gesture, wave])

  return (
    <button
      title={only ? props['aria-label'] : undefined}
      {...props}
      type={type}
      className={className ? 'loruni-button ' + className : 'loruni-button'}
      data-variant={variant}
      data-size={size}
      data-full={fullWidth || undefined}
      data-icon-only={only || undefined}
      data-confirmed={showCheck || undefined}
      data-wave={wave ? gesture : undefined}
      disabled={disabled}
      aria-disabled={locked || undefined}
      aria-busy={loading || undefined}
      aria-description={loading ? 'Caricamento in corso' : showCheck ? 'Azione completata' : props['aria-description']}
      onPointerDown={event => {
        if (event.isPrimary && event.button === 0) suppressedPress.current = Boolean(locked)
        if (locked) return
        // Touch browsers can defer :active until the end of the contact.
        if (event.isPrimary && event.button === 0) {
          setPhase(wave && event.pointerType !== 'mouse' ? 'contact' : undefined)
        }
        onPointerDown?.(event)
      }}
      onPointerUp={event => {
        if (locked || suppressedPress.current) return
        // Mobile click can arrive a frame after pointerup. Preserve the current front.
        if (event.isPrimary && phase === 'contact') setPhase('release')
        onPointerUp?.(event)
      }}
      onPointerCancel={event => {
        suppressedPress.current = false
        if (locked) return
        if (event.isPrimary) setPhase(undefined)
        onPointerCancel?.(event)
      }}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          if (locked || event.repeat) {
            event.preventDefault()
            return
          }
          setPhase(undefined)
        }
        onKeyDown?.(event)
      }}
      onClick={event => {
        if (locked || (event.detail > 0 && suppressedPress.current)) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (wave) setPhase('release')
        onClick?.(event)
      }}
    >
      <ButtonFace icon={icon} iconPosition={iconPosition} wave={wave} link={variant === 'link'} surface={surface}>{children}</ButtonFace>
      {loading && (
        <svg className="button-shaker" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 5V2.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8V5" />
          <path d="M5.5 9.5C5.5 7 7.5 5 10 5h4c2.5 0 4.5 2 4.5 4.5H5.5Z" />
          <path d="m6 9.5 2 11.4a1.3 1.3 0 0 0 1.3 1.1h5.4a1.3 1.3 0 0 0 1.3-1.1L18 9.5" />
        </svg>
      )}
      {showCheck && <Check aria-hidden="true" />}
    </button>
  )
}
