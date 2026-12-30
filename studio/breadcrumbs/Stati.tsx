import { Layers } from 'lucide-react'
import { Breadcrumbs } from '../../src/components/Breadcrumbs'

export function Esempio() {
  return <Breadcrumbs label="Stati del link" items={[
    { label: 'Cocktail', href: '#cocktail', icon: Layers },
    { label: 'Aurora' },
  ]} />
}
