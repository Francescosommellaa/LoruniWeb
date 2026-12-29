import { Choicebox } from '../../src/components/Choicebox'

const profili = [
  { value: 'fresco', label: 'Fresco', description: 'Lime e menta, con un finale leggero.' },
  { value: 'intenso', label: 'Intenso', description: 'Cacao e caffè, con un finale amaro.' },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Choicebox surface={surface} label="Profilo del cocktail"
    options={profili} defaultValue="fresco" disabled />
}
