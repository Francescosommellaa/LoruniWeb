import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio({ current = 'Orari' }: { current?: string } = {}) {
  return (
    <nav aria-label="Menu laterale">
      {['Carta', 'Eventi', 'Orari'].map(label => (
        <NavigationLink key={label} className="index-entry" href={'#' + label.toLowerCase()}
          aria-current={label === current ? 'page' : undefined}>{label}</NavigationLink>
      ))}
    </nav>
  )
}
