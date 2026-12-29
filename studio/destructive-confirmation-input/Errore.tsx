import { useState } from 'react'
import { DestructiveConfirmationInput } from '../../src/components/DestructiveConfirmationInput'

const bozza = 'Tramonto'
const messaggio = 'Il nome della bozza deve coincidere esattamente.'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [nome, impostaNome] = useState('tramonto')

  return <DestructiveConfirmationInput surface={surface}
    verificationLabel="il nome della bozza" verificationPhrase={bozza}
    value={nome} onChange={event => impostaNome(event.currentTarget.value)}
    error={nome !== bozza ? messaggio : undefined} reserveError={messaggio} />
}
