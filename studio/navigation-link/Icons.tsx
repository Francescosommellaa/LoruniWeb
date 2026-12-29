import { House } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <>
      <NavigationLink href="#inizio" surface="secondary" size="small" icon={House} aria-label="Inizio" />
      <NavigationLink href="#inizio" surface="secondary" size="medium" icon={House} aria-label="Inizio" />
      <NavigationLink href="#inizio" surface="secondary" size="large" icon={House} aria-label="Inizio" />
    </>
  )
}
