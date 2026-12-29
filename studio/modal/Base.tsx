import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const scelta = useRef('Alba')
  const [cocktail, mostra] = useState('Alba')
  const prossimo = cocktail === 'Alba' ? 'Luna' : 'Alba'

  return (
    <Modal surface={surface} trigger="Cambia cocktail" title="Cambia cocktail"
      onOpen={() => mostra(scelta.current)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button onClick={() => { scelta.current = prossimo; chiudi() }}>{'Scegli ' + prossimo}</Button>
      </>}>
      <p>Vuoi sostituire <strong>{cocktail}</strong> con {prossimo} nella degustazione?</p>
    </Modal>
  )
}
