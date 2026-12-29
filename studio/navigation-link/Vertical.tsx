import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <nav aria-label="Azioni e navigazione">
      <NavigationLink className="index-entry" href="#componenti/button">Button</NavigationLink>
      <NavigationLink className="index-entry" href="#componenti/link">Link</NavigationLink>
      <NavigationLink className="index-entry" href="#componenti/navigation-link" aria-current="page">NavigationLink</NavigationLink>
    </nav>
  )
}
