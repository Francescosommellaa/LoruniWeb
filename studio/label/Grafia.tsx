import { useState } from 'react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [mancante, segnala] = useState(false)

  return <Input surface={surface} label="pH della miscela" required
    onChange={() => segnala(false)} onBlur={event => segnala(event.currentTarget.validity.valueMissing)}
    validation={mancante ? { state: 'error', message: 'Inserisci il pH della miscela.' } : { state: 'neutral' }}
    placeholder="Es. 3,5" inputMode="decimal" autoComplete="off" />
}
