import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const annulla = useRef<HTMLButtonElement>(null)
  const [bicchiere, scegli] = useState('Calice')
  const [prossimo, proponi] = useState('Tumbler')

  return <>
    <Modal surface={surface} trigger="Cambia bicchiere" title="Cambia bicchiere" initialFocus={annulla}
      onOpen={() => proponi(bicchiere === 'Calice' ? 'Tumbler' : 'Calice')}
      actions={chiudi => <>
        <Button ref={annulla} variant="outline" onClick={chiudi}>Annulla</Button>
        <Button onClick={() => { scegli(prossimo); chiudi() }}>{'Usa ' + prossimo}</Button>
      </>}>
      <p>Il bicchiere cambierà per tutti gli assaggi della lista.</p>
    </Modal>
    <output>{bicchiere}</output>
  </>
}
