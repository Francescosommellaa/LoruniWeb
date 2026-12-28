import type { ComponentPropsWithRef } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Scia } from './Scia'
import './Link.css'

export type AnchorProps = Omit<ComponentPropsWithRef<'a'>,
  'children' | 'role' | 'aria-disabled' | 'aria-pressed' | 'onClick' | 'onClickCapture'
> & { href: string }

export type LinkProps = AnchorProps & {
  children: string
  icon?: LucideIcon
  iconPosition?: 'start' | 'end'
  underlined?: boolean
}

export function Link({
  children, icon: Icon, iconPosition = 'end', underlined, className = '', href, ...anchor
}: LinkProps) {
  const icon = Icon && <Icon aria-hidden="true" />
  return (
    <a {...anchor} href={href} className={['loruni-link', className].filter(Boolean).join(' ')}>
      {iconPosition === 'start' && icon}
      <Scia underlined={underlined}>{children}</Scia>
      {iconPosition === 'end' && icon}
    </a>
  )
}
