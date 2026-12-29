import { ArrowRight } from 'lucide-react'
import { Badge } from '../../src/components/Badge'
import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <NavigationLink className="index-entry" href="#carta">
      Carta
      <Badge size="small" variant="accent">Novità</Badge>
      <ArrowRight size="var(--dimensions-icon-s)" aria-hidden="true" />
    </NavigationLink>
  )
}
