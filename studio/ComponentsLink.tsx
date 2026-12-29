import { ArrowLeft } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'

export function ComponentsLink() {
  return <NavigationLink className="components-link" href="#componenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Componenti</NavigationLink>
}
