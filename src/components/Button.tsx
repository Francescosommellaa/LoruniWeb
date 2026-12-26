import type { ComponentPropsWithRef, ReactElement } from 'react'
import { Check, Hourglass } from 'lucide-react'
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

export function Button({
  variant = 'primary', size = 'medium', fullWidth, loading, disabled, confirmed,
  icon, iconPosition = 'start', children, className, type = 'button',
  onClick, 'aria-disabled': unavailable, ...props
}: ButtonProps) {
  const blocked = loading || unavailable === true || unavailable === 'true'
  const showCheck = confirmed && !blocked && !disabled
  const only = iconPosition === 'only'
  const glyph = icon && <span className="button-glyph" aria-hidden="true">{icon}</span>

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
      disabled={disabled}
      aria-disabled={blocked || undefined}
      aria-busy={loading || undefined}
      aria-description={loading ? 'Caricamento in corso' : showCheck ? 'Azione completata' : props['aria-description']}
      onClick={blocked ? event => {
        event.preventDefault()
        event.stopPropagation()
      } : onClick}
    >
      <span className="button-content">
        {iconPosition !== 'end' && glyph}
        {!only && <span className="button-label">{children}</span>}
        {iconPosition === 'end' && glyph}
      </span>
      {loading && <Hourglass aria-hidden="true" />}
      {showCheck && <Check aria-hidden="true" />}
    </button>
  )
}
