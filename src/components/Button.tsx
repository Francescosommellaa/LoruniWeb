import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { ControlSurface, type ControlContent, type ControlSize, type ControlVariant } from './ControlSurface'
import { checkControl, type CommandProps } from './control-contract'

export type ButtonVariant = ControlVariant
export type ButtonSize = ControlSize

type ButtonContent =
  | (ControlContent & { prefixIcon?: never, suffixIcon?: never })
  | { children: string, prefixIcon?: ReactElement, suffixIcon?: ReactElement, icon?: never, iconPosition?: never }

export type ButtonProps = Omit<CommandProps, 'children'> & ButtonContent & (
  | { children: string, showLabelWhileLoading?: boolean }
  | { children?: never, showLabelWhileLoading?: never }
) & {
  rounded?: boolean
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  loading?: boolean
  /** Set by the caller only when the action has succeeded. */
  confirmed?: boolean
}

export function Button(input: ButtonProps) {
  return <ButtonBody input={input} />
}

/** Shared button mechanics. ActionButton keeps feedback mounted through its exit. */
export function ButtonBody({ input, feedback }: {
  input: ButtonProps
  feedback?: (icon: ReactElement | undefined) => ReactNode
}) {
  checkControl('Button', input)
  const {
    variant = 'primary', size = 'medium', fullWidth, loading, disabled, confirmed,
    icon, iconPosition = 'start', prefixIcon, suffixIcon, rounded, showLabelWhileLoading,
    children, className, type = 'button',
    onClick, onPointerDown, onPointerUp, onPointerCancel, onKeyDown, 'aria-disabled': unavailable, ...props
  } = input
  if ((prefixIcon || suffixIcon) && (icon || input.iconPosition || !children?.trim())) {
    throw Error('Button richiede testo e icone separate da icon e iconPosition')
  }
  if (showLabelWhileLoading && (iconPosition === 'only' || !children?.trim())) {
    throw Error('Button richiede testo per showLabelWhileLoading')
  }
  const blocked = loading || unavailable === true || unavailable === 'true'
  const [phase, setPhase] = useState<'contact' | 'release' | 'return'>()
  const surface = useRef<HTMLSpanElement>(null)
  const suppressedPress = useRef(false)
  const wave = !blocked && !disabled
  const showCheck = confirmed && !blocked && !disabled
  const locked = disabled || blocked || showCheck
  if (!wave && phase) setPhase(undefined)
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

  const shaker = loading ? (
    <svg className="button-shaker" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5V2.8a.8.8 0 0 1 .8-.8h4.4a.8.8 0 0 1 .8.8V5" />
      <path d="M5.5 9.5C5.5 7 7.5 5 10 5h4c2.5 0 4.5 2 4.5 4.5H5.5Z" />
      <path d="m6 9.5 2 11.4a1.3 1.3 0 0 0 1.3 1.1h5.4a1.3 1.3 0 0 0 1.3-1.1L18 9.5" />
    </svg>
  ) : undefined
  const withLabel = loading && showLabelWhileLoading
  const status = showCheck ? <Check aria-hidden="true" /> : showLabelWhileLoading ? undefined : shaker
  return (
    <button
      title={only ? props['aria-label'] : undefined}
      {...props}
      type={type}
      className={['loruni-button', 'control-surface', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-size={size}
      data-prefix-icon={prefixIcon && !withLabel ? true : undefined}
      data-rounded={rounded || undefined}
      data-loading-label={showLabelWhileLoading || undefined}
      data-full={fullWidth || undefined}
      data-icon-only={only || undefined}
      data-confirmed={showCheck || undefined}
      data-wave={wave ? gesture : undefined}
      disabled={disabled}
      aria-disabled={(!disabled && locked) || undefined}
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
        const activates = event.key === ' ' || event.key === 'Enter'
        if (locked || (activates && event.repeat)) {
          if (activates) event.preventDefault()
          return
        }
        if (activates) setPhase(undefined)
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
      <ControlSurface wave={wave} surface={surface}
        icon={withLabel ? shaker : prefixIcon ?? icon} iconPosition={withLabel ? 'start' : iconPosition}
        suffixIcon={withLabel && !prefixIcon ? undefined : suffixIcon}>
        {only ? undefined : <span className="button-label">{children}</span>}
      </ControlSurface>
      {feedback ? feedback(status) : status}
    </button>
  )
}
