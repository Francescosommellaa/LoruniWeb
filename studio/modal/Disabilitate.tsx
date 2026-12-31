import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [scelto, scegli] = useState(false)
  const aggiunto = useRef(false)
  const [conferma, mostra] = useState(false)

  return (
    <Modal surface={surface} trigger="Aggiungi alla lista" title="Aggiungi alla lista"
      onOpen={() => { scegli(false); mostra(aggiunto.current) }}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!scelto} onClick={() => { aggiunto.current = true; chiudi() }}>Aggiungi</Button>
      </>}>
      <p>{conferma && <><strong>Luna aggiunta</strong>. </>}Seleziona il cocktail per aggiungere un assaggio alla lista.</p>
      <Checkbox label="Luna" surface={surface} checked={scelto} onCheckedChange={scegli} />
    </Modal>
  )
}
