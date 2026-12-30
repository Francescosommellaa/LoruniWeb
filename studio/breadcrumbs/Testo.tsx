import { House } from 'lucide-react'
import { Breadcrumbs } from '../../src/components/Breadcrumbs'

export function Esempio() {
  return <Breadcrumbs label="Percorso con testo lungo" items={[
    { label: 'Inizio', href: '#inizio', icon: House, iconOnly: true },
    { label: 'Le proposte della stagione estiva', href: '#menu' },
    { label: 'Cocktail agli agrumi e alle erbe aromatiche' },
  ]} />
}
