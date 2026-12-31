import { useState } from 'react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [mancante, segnala] = useState(false)

  return <Input surface={surface} label="Cocktail" placeholder="Luna" required
    onChange={() => segnala(false)} onBlur={event => segnala(event.currentTarget.validity.valueMissing)}
    validation={mancante ? { state: 'error', message: 'Inserisci il nome del cocktail.' } : { state: 'neutral' }}
    helperText="Usa il nome che apparirà sulla carta." autoComplete="off" />
}
