import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [scelto, scegli] = useState(false)
  const [aggiunto, aggiungi] = useState(false)

  return <>
    <Modal surface={surface} trigger="Aggiungi alla lista" title="Aggiungi alla lista"
      onOpen={() => scegli(false)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!scelto} onClick={() => { aggiungi(true); chiudi() }}>Aggiungi</Button>
      </>}>
      <p>Seleziona il cocktail da aggiungere alla lista degli assaggi.</p>
      <Checkbox label="Luna" surface={surface} checked={scelto} onCheckedChange={scegli} />
    </Modal>
    <output>{aggiunto ? 'Luna aggiunta' : 'Lista vuota'}</output>
  </>
}
