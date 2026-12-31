import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const campo = useRef<HTMLInputElement>(null)
  const [nome, salva] = useState('Gli agrumati')
  const [bozza, modifica] = useState(nome)
  const nuovoNome = bozza.trim()

  return (
    <Modal surface={surface} trigger="Rinomina la lista" title="Rinomina la lista" initialFocus={campo}
      onOpen={() => modifica(nome)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!nuovoNome} onClick={() => { salva(nuovoNome); chiudi() }}>Salva</Button>
      </>}>
      <Input ref={campo} label="Nome della lista" surface={surface} autoComplete="off" required
        placeholder="Es. Gli agrumati"
        validation={nuovoNome ? { state: 'neutral' } : { state: 'error', message: 'Inserisci il nome della lista.' }}
        value={bozza} onChange={event => modifica(event.target.value)} />
    </Modal>
  )
}
