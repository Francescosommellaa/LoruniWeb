import { useState } from 'react'
import { DestructiveConfirmationInput } from '../../src/components/DestructiveConfirmationInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [nome, impostaNome] = useState('Al')

  return <>
    <DestructiveConfirmationInput surface={surface} verificationPhrase="Alba"
      value={nome} onChange={event => impostaNome(event.currentTarget.value)} />
    <DestructiveConfirmationInput surface={surface} verificationPhrase="Alba"
      value="Al" disabled />
  </>
}
