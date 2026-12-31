import { House } from 'lucide-react'
import { Breadcrumbs } from '../../src/components/Breadcrumbs'

export function Esempio() {
  return <Breadcrumbs label="Percorso compresso" maxItems={2} items={[
    { label: 'Inizio', href: '#inizio', icon: House, iconOnly: true },
    { label: 'Menu', href: '#menu' },
    { label: 'Analcolici', href: '#analcolici' },
    { label: 'Rugiada' },
  ]} />
}
