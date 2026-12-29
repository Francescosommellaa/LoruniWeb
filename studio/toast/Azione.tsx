import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  const [mostra, prepara] = useState<() => void>()
  return <Toast trigger={apri => <Button onClick={() => {
    prepara(() => apri)
    apri()
  }}>Cerca Luna</Button>} action={mostra && { label: 'Mostra', onClick: () => {
    prepara(undefined)
    mostra()
  } }}>
    {mostra ? 'Ricetta trovata' : 'Bergamotto e salvia'}
  </Toast>
}
