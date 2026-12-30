import { Filters } from '../../src/components/Filters'

const gusti = ['Agrumato', 'Erbaceo', 'Speziato'].map(label => ({ label, value: label }))
const basi = ['Gin', 'Rum', 'Tequila', 'Whisky'].map(label => ({ label, value: label }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Filters surface={surface} filters={[
    { key: 'gusto', label: 'Gusto', options: gusti },
    { key: 'base', label: 'Base', options: basi },
  ]} />
}
