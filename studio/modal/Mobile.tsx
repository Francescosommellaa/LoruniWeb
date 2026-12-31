import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [ricetta, salva] = useState({ nome: 'Luna', guarnizione: 'Rosmarino' })
  const [bozza, modifica] = useState(ricetta)
  const nome = bozza.nome.trim()
  const guarnizione = bozza.guarnizione.trim()

  return (
    <Modal surface={surface} trigger="Modifica la ricetta" title="Modifica la ricetta" onOpen={() => modifica(ricetta)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!nome || !guarnizione}
          onClick={() => { salva(bozza); chiudi() }}>Salva</Button>
      </>}>
      <Input label="Cocktail" surface={surface} autoComplete="off" value={bozza.nome}
        required placeholder="Es. Luna"
        validation={nome ? { state: 'neutral' } : { state: 'error', message: 'Inserisci il nome del cocktail.' }}
        onChange={event => modifica({ ...bozza, nome: event.target.value })} />
      <Input label="Guarnizione" surface={surface} autoComplete="off" value={bozza.guarnizione}
        required placeholder="Es. Rosmarino"
        validation={guarnizione ? { state: 'neutral' } : { state: 'error', message: 'Inserisci la guarnizione.' }}
        onChange={event => modifica({ ...bozza, guarnizione: event.target.value })} />
    </Modal>
  )
}
