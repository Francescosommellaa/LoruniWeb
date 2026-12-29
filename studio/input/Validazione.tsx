import { useState } from 'react'
import { Mail } from 'lucide-react'
import type { FieldValidation } from '../../src/components/Field'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [esito, aggiorna] = useState<FieldValidation>({ state: 'neutral' })

  return <Input surface={surface} type="email" label="Email" startIcon={<Mail />} required
    placeholder="nome@example.org" helperText="Usa un indirizzo di esempio."
    inputMode="email" autoComplete="email" validation={esito}
    onChange={() => aggiorna({ state: 'neutral' })}
    onBlur={event => {
      const { valid, valueMissing } = event.currentTarget.validity
      aggiorna(valid ? { state: 'success', message: 'Formato corretto.' }
        : { state: 'error', message: valueMissing ? 'Inserisci un indirizzo.' : 'Controlla il formato.' })
    }} />
}
