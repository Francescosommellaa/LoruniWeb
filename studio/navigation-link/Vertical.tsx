import { NavigationLink } from '../../src/components/NavigationLink'

const items = ['Carta', 'Eventi', 'Orari']

export function Esempio({ current = 'Orari' }: { current?: string } = {}) {
  const index = items.indexOf(current)
  return (
    <nav className="vertical-menu" aria-label="Menu laterale">
      {items.map(label => (
        <NavigationLink key={label} className="index-entry" href={'#' + label.toLowerCase()}
          aria-current={label === current ? 'page' : undefined}>{label}</NavigationLink>
      ))}
      {index >= 0 && (
        <span className="vertical-selection" aria-hidden="true" style={{
          '--row': index, '--rows': items.length,
        } as React.CSSProperties}>
          {items.map(label => <span key={label}>{label}</span>)}
        </span>
      )}
    </nav>
  )
}
