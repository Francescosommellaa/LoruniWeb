import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <>
      <NavigationLink href="#carta" surface="primary" size="medium">Carta</NavigationLink>
      <NavigationLink href="#carta" surface="secondary" size="medium">Carta</NavigationLink>
      <NavigationLink href="#carta" surface="ghost" size="medium">Carta</NavigationLink>
    </>
  )
}
