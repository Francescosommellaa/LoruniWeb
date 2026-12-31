import { useId } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

type Props = {
  current: string
  catalog: { title: string, href: string, warm?: string }[]
  label: string
  className?: string
  prepare?: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

export function PageDirections({ current, catalog, label, className = '', prepare }: Props) {
  const id = useId()
  const index = catalog.findIndex(page => page.href === current)
  if (index < 0) return null
  const previous = catalog[index - 1]
  const next = catalog[index + 1]
  return (
    <nav className={'page-directions ' + className} aria-label={label}>
      {previous && (
        <div>
          <small id={id + '-previous'}>Precedente</small>
          <NavigationLink rel="prev" surface="ghost" aria-describedby={id + '-previous'} href={previous.href} icon={ArrowLeft} iconPosition="start"
            {...(previous.warm && prepare?.(previous.warm))}>{previous.title}</NavigationLink>
        </div>
      )}
      {next && (
        <div>
          <small id={id + '-next'}>Successivo</small>
          <NavigationLink rel="next" surface="ghost" aria-describedby={id + '-next'} href={next.href} icon={ArrowRight}
            {...(next.warm && prepare?.(next.warm))}>{next.title}</NavigationLink>
        </div>
      )}
    </nav>
  )
}
