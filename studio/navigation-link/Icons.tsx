import { House } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <>
      <NavigationLink href="#inizio" surface="primary" size="small" icon={House} aria-label="Inizio" />
      <NavigationLink href="#inizio" surface="primary" size="medium" icon={House} aria-label="Inizio" />
      <NavigationLink href="#inizio" surface="primary" size="large" icon={House} aria-label="Inizio" />
    </>
  )
}
