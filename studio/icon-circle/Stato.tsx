import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { IconCircle } from '../../src/components/IconCircle'

export function Esempio() {
  const [disponibile, impostaDisponibile] = useState(true)

  return (
    <>
      <output>
        <IconCircle icon={disponibile ? Check : Minus}
          variant={disponibile ? 'success' : 'warning'} enter />
        {disponibile ? 'Disponibile' : 'Esaurito'}
      </output>
      <Button size="small" variant="outline" onClick={() => impostaDisponibile(v => !v)}>
        Cambia stato
      </Button>
    </>
  )
}
