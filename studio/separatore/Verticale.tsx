import { NavigationLink } from '../../src/components/NavigationLink'
import { Separatore } from '../../src/components/Separatore'

export function Esempio() {
  return (
    <nav aria-label="Carta del bar" style={{
      display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-8)',
    }}>
      <NavigationLink surface="ghost" size="small" href="#cocktail">Cocktail</NavigationLink>
      <Separatore orientation="vertical" />
      <NavigationLink surface="ghost" size="small" href="#analcolici">Analcolici</NavigationLink>
    </nav>
  )
}
