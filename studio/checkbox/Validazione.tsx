import { useState } from 'react'
import { Checkbox } from '../../src/components/Checkbox'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [crushed, setCrushed] = useState(true)
  return <Checkbox surface={surface} checked={crushed} onCheckedChange={setCrushed}
      invalid={crushed} label="Ghiaccio tritato"
      errorMessage="Togli il ghiaccio tritato per questo bicchiere." />
}
