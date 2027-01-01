import type { LucideIcon } from 'lucide-react'
import './Badge.css'

export type BadgeProps = {
  children: string | number
  variant?: 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'error'
  size?: 'small' | 'medium' | 'large'
  solid?: boolean
  icon?: LucideIcon
  circularIcon?: boolean
}

export function Badge({
  children, variant = 'neutral', size = 'medium', solid = false, icon: Icon, circularIcon = false,
}: BadgeProps) {
  return (
    <span className="loruni-badge motion-palette" data-variant={variant} data-size={size}
      data-solid={solid || undefined} data-circular={circularIcon || undefined}>
      {Icon && <Icon aria-hidden="true" />}
      {children}
    </span>
  )
}
