import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

const notifiche = [
  { variant: 'success', testo: 'Luna aggiunto alla carta.' },
  { variant: 'warning', testo: 'Manca la foto di Aurora.' },
  { variant: 'success', testo: 'Bozza salvata.' },
] as const

export function Esempio() {
  const [indice, scegli] = useState(0)
  const { variant, testo } = notifiche[indice]
  return (
    <Toast variant={variant} trigger={mostra => <Button onClick={() => {
      mostra()
      scegli((indice + 1) % notifiche.length)
    }}>Aggiungi notifica</Button>}>
      {testo}
    </Toast>
  )
}
