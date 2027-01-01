import type { LucideIcon } from 'lucide-react'
import '../styles/materials.css'
import './IconCircle.css'

export type IconCircleProps = {
  icon: LucideIcon
  size?: 'small' | 'medium' | 'large'
  variant?: 'neutral' | 'info' | 'success' | 'warning' | 'error'
  solid?: boolean
  enter?: boolean
  'aria-label'?: string
}

export function IconCircle({
  icon: Icon, size = 'medium', variant = 'neutral', solid, enter, 'aria-label': label,
}: IconCircleProps) {
  const name = label?.trim() || undefined
  const classes = ['loruni-icon-circle', 'icon-circle-' + size, 'icon-circle-' + variant,
    solid && 'icon-circle-solid', enter && 'icon-circle-enter motion-scale']
  return <Icon className={classes.filter(Boolean).join(' ')} role={name ? 'img' : undefined}
    aria-label={name} aria-hidden={!name} focusable="false" />
}
