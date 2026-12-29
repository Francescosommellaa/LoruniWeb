import { useState } from 'react'
import { Choicebox } from '../../src/components/Choicebox'

const note = [
  { value: 'agrumi', label: 'Agrumi', description: 'Scorza di limone e pompelmo rosa.' },
  { value: 'erbe', label: 'Erbe', description: 'Salvia, basilico e menta fresca.' },
  { value: 'spezie', label: 'Spezie', description: 'Pepe nero e cardamomo.' },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [scelte, scegli] = useState(['agrumi'])
  return <Choicebox multiple surface={surface} label="Note aromatiche"
    options={note} value={scelte} onValueChange={scegli} />
}
