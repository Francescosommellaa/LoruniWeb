import { Palette } from 'lucide-react'
import { Breadcrumbs } from '../../src/components/Breadcrumbs'

export function Esempio() {
  return <Breadcrumbs label="Pagina corrente" items={[
    { label: 'Menu', href: '#menu' },
    { label: 'Analcolici', icon: Palette },
  ]} />
}
