import type { ReactElement, Ref } from 'react'
import { buttonLiquid } from './button-liquid'
import './ControlSurface.css'

export type ControlVariant = 'primary' | 'secondary' | 'outline' | 'ghost'
export type ControlSize = 'small' | 'medium' | 'large'

export type ControlContent =
  | { children: string, icon?: ReactElement, iconPosition?: 'start' | 'end' }
  | { children?: never, icon: ReactElement, iconPosition: 'only', 'aria-label': string }

export function ControlSurface({ icon, iconPosition, suffixIcon, children, wave, surface }: {
  icon?: ReactElement
  suffixIcon?: ReactElement
  iconPosition?: ControlContent['iconPosition']
  children?: ReactElement
  wave: boolean
  surface?: Ref<HTMLSpanElement>
}) {
  const glyph = icon && <span className="button-glyph" aria-hidden="true">{icon}</span>
  return <>
    {wave && <span className="button-wave" ref={surface} aria-hidden="true">
      <canvas width="1" height="1" ref={buttonLiquid} />
    </span>}
    <span className="button-content">
      {iconPosition !== 'end' && glyph}
      {children}
      {iconPosition === 'end' && glyph}
      {suffixIcon && <span className="button-glyph" aria-hidden="true">{suffixIcon}</span>}
    </span>
  </>
}
