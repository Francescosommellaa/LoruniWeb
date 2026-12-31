import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { StatusDot } from '../../src/components/StatusDot'

const stati = ['queued', 'building', 'ready'] as const

export function Esempio() {
  const [indice, impostaIndice] = useState(0)

  return (
    <>
      <Button size="small" variant="outline"
        onClick={() => impostaIndice(i => (i + 1) % stati.length)}>
        Cambia stato
      </Button>
      <output aria-label="Aggiornamento della carta">
        <StatusDot state={stati[indice]} label />
      </output>
    </>
  )
}
