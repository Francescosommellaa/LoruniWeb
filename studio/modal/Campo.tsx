import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'
import { TextInput } from '../../src/components/TextInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const campo = useRef<HTMLInputElement>(null)
  const [nome, salva] = useState('Gli agrumati')
  const [bozza, modifica] = useState(nome)

  return <>
    <Modal surface={surface} trigger="Rinomina la lista" title="Rinomina la lista" initialFocus={campo}
      onOpen={() => modifica(nome)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!bozza.trim()} onClick={() => { salva(bozza.trim()); chiudi() }}>Salva</Button>
      </>}>
      <TextInput ref={campo} label="Nome della lista" surface={surface} autoComplete="off"
        value={bozza} onChange={event => modifica(event.target.value)} />
    </Modal>
    <output>{nome}</output>
  </>
}
