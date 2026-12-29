import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <>
      <NavigationLink href="#componenti/button" surface="primary" size="medium">Button</NavigationLink>
      <NavigationLink href="#componenti/button" surface="secondary" size="medium">Button</NavigationLink>
      <NavigationLink href="#componenti/button" surface="ghost" size="medium">Button</NavigationLink>
    </>
  )
}
