import { Choicebox } from '../../src/components/Choicebox'

const note = [
  { value: 'spezie', label: 'Spezie', description: 'Pepe nero e cardamomo.', disabled: true },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Choicebox multiple surface={surface} label="Note aromatiche" options={note} />
}
