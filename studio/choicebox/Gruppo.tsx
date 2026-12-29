import { useState } from 'react'
import { Checkbox } from '../../src/components/Checkbox'
import { Choicebox } from '../../src/components/Choicebox'

const profili = [
  { value: 'fresco', label: 'Fresco', description: 'Lime e menta, con un finale leggero.' },
  { value: 'intenso', label: 'Intenso', description: 'Cacao e caffè, con un finale amaro.' },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [modifica, consentiModifica] = useState(false)
  return <>
    <Checkbox surface={surface} label="Modifica il profilo"
      checked={modifica} onCheckedChange={consentiModifica} />
    <Choicebox surface={surface} label="Profilo del cocktail"
      options={profili} defaultValue="fresco" disabled={!modifica} />
  </>
}
