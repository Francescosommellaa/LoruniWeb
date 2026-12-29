import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <>
      <NavigationLink disabled href="#carta" surface="primary" size="medium">Carta</NavigationLink>
      <NavigationLink disabled href="#carta" surface="secondary" size="medium">Carta</NavigationLink>
      <NavigationLink disabled href="#carta" surface="ghost" size="medium">Carta</NavigationLink>
    </>
  )
}
