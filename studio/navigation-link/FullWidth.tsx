import { ArrowRight } from 'lucide-react'
import { NavigationLink } from '../../src/components/NavigationLink'

export function Esempio() {
  return (
    <div>
      <NavigationLink href="#componenti/cursor" surface="primary" fullWidth icon={ArrowRight}>
        Cursor &amp; Smoke Effect
      </NavigationLink>
    </div>
  )
}
