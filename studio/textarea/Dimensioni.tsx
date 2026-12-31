import { useState } from 'react'
import { Textarea } from '../../src/components/Textarea'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [ingredients, setIngredients] = useState('Pompelmo rosa\nTimo\nLime\nSoda')
  return <Textarea surface={surface} label="Ingredienti" minRows={2} maxRows={5} spellCheck={false}
    placeholder="Es. Pompelmo rosa" value={ingredients} onChange={event => setIngredients(event.target.value)}
    helperText="Aggiungi un ingrediente per riga." />
}
