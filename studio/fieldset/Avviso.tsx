import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [originale, ripristina] = useState(false)

  return (
    <Fieldset legend="Ricetta di Luna" surface={surface}
      description="La versione originale abbina il bergamotto al rosmarino. In questa variante il pompelmo sostituisce il bergamotto e la salvia prende il posto del rosmarino."
      message={originale ? undefined : { tone: 'warning', text: 'Il ripristino sostituisce entrambi gli ingredienti.' }}
      note={<span role="status">{originale ? 'Bergamotto e rosmarino' : 'Pompelmo e salvia'}</span>}
      actions={<>
        <Button variant="ghost" aria-disabled={!originale} onClick={() => ripristina(false)}>Annulla</Button>
        <Button aria-disabled={originale} onClick={() => ripristina(true)}>Ripristina</Button>
      </>} />
  )
}
