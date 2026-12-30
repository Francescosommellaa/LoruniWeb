import { Filters } from '../../src/components/Filters'

const gusti = ['Agrumato', 'Erbaceo', 'Speziato'].map(label => ({ label, value: label }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Filters surface={surface} filters={[
    { key: 'carta', label: 'Carta', readOnly: 'Estate' },
    { key: 'gusto', label: 'Gusto', options: gusti },
    { key: 'analcolico', label: 'Senza alcol', boolean: true },
  ]} />
}
