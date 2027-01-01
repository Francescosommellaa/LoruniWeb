import { Exploration } from '../../src/motion/Exploration'
import { NavigationLink } from '../../src/components/NavigationLink'

export type MenuProps = {
  label: string
  current: string
  items: { title: string, href: string, onFocus?: () => void, onMouseEnter?: () => void }[]
}

export function VerticalMenu({ items, current, label }: MenuProps) {
  const index = items.findIndex(item => item.href === current)
  return (
    <nav className="vertical-menu" aria-label={label}>
      {items.map(({ title, href, ...events }) => (
        <NavigationLink key={href} className="index-entry" href={href} {...events}
          aria-current={href === current ? 'page' : undefined}>{title}</NavigationLink>
      ))}
      {index >= 0 && (
        <span className="vertical-selection" aria-hidden="true" style={{
          '--row': index, '--rows': items.length,
        } as React.CSSProperties}>
          {items.map(item => <span key={item.href}>{item.title}</span>)}
        </span>
      )}
      <Exploration />
    </nav>
  )
}

const items = ['Carta', 'Eventi', 'Orari'].map(title => ({ title, href: '#' + title.toLowerCase() }))

export function Esempio({ current = 'Orari' }: { current?: string } = {}) {
  return <VerticalMenu label="Menu laterale" items={items} current={'#' + current.toLowerCase()} />
}
