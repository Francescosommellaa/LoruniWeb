import { useState } from 'react'
import { Badge } from '../../src/components/Badge'
import { Button } from '../../src/components/Button'

export function Esempio() {
  const [disponibile, impostaDisponibile] = useState(true)

  return (
    <>
      <Button size="small" variant="outline" onClick={() => impostaDisponibile(v => !v)}>
        Cambia stato
      </Button>
      <output aria-label="Disponibilità del cocktail">
        <Badge variant={disponibile ? 'success' : 'error'}>
          {disponibile ? 'Disponibile' : 'Esaurito'}
        </Badge>
      </output>
    </>
  )
}
