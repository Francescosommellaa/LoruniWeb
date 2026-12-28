import { ArrowUp } from 'lucide-react'
import { Button } from './Button'
import { NavigationLink } from './NavigationLink'
import './BackToTop.css'

type BackToTopProps = {
  atBottom?: boolean
  background?: 'light' | 'dark'
  className?: string
} & (
  | { href: `#${string}`, onReturn?: never }
  | { href?: never, onReturn: () => void }
)

/** The scroll owner supplies the destination and knows when its end is reached. */
export function BackToTop({ href, onReturn, atBottom = true, background = 'light', className }: BackToTopProps) {
  const variant = background === 'dark' ? 'secondary' : 'primary'
  const classes = className ? 'back-to-top ' + className : 'back-to-top'
  return href !== undefined
    ? <NavigationLink className={classes} data-bottom={atBottom || undefined} href={href}
        aria-label="Torna in alto" surface={variant} icon={ArrowUp} iconPosition="only" />
    : <Button className={classes} data-bottom={atBottom || undefined} size="large" variant={variant}
        aria-label="Torna in alto" icon={<ArrowUp />} iconPosition="only" onClick={onReturn} />
}
