import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  const [saved, setSaved] = useState(true)
  return <>
    <Toast duration={8000} trigger={(show, dismiss) => <Button onClick={() => {
      setSaved(!saved)
      if (saved) show()
      else dismiss()
    }}>{saved ? 'Rimuovi Luna' : 'Aggiungi Luna'}</Button>}
      action={{ label: 'Annulla', onClick: () => setSaved(true) }}>
      Luna rimosso dai preferiti
    </Toast>
    <span>{saved ? 'Luna nei preferiti' : 'Nessun preferito'}</span>
  </>
}
