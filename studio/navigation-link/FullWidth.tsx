import { ArrowRight } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <div>
      <NavigationLink href="#cocktail" surface="primary" fullWidth icon={ArrowRight}>
        Scopri i cocktail
      </NavigationLink>
    </div>
  )
}
