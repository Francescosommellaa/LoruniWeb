import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const annulla = useRef<HTMLButtonElement>(null)
  const scelta = useRef('Calice')
  const [bicchiere, mostra] = useState('Calice')
  const prossimo = bicchiere === 'Calice' ? 'Tumbler' : 'Calice'

  return (
    <Modal surface={surface} trigger="Cambia bicchiere" title="Cambia bicchiere" initialFocus={annulla}
      onOpen={() => mostra(scelta.current)}
      actions={chiudi => <>
        <Button ref={annulla} variant="outline" onClick={chiudi}>Annulla</Button>
        <Button onClick={() => { scelta.current = prossimo; chiudi() }}>{'Usa ' + prossimo}</Button>
      </>}>
      <p>Vuoi passare da <strong>{bicchiere}</strong> a {prossimo} per tutti gli assaggi della lista?</p>
    </Modal>
  )
}
