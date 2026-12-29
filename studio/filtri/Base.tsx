import { Filters } from '../../src/components/Filters'

const gusti = ['Agrumato', 'Erbaceo', 'Speziato'].map(label => ({ label, value: label }))
const basi = ['Gin', 'Rum', 'Tequila', 'Whisky'].map(label => ({ label, value: label }))

export function Esempio() {
  return <Filters filters={[
    { key: 'gusto', label: 'Gusto', options: gusti },
    { key: 'base', label: 'Base', options: basi },
  ]} />
}
