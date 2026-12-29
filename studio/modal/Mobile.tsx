import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'
import { TextInput } from '../../src/components/TextInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [ricetta, salva] = useState({ nome: 'Luna', guarnizione: 'Rosmarino' })
  const [bozza, modifica] = useState(ricetta)

  return <>
    <Modal surface={surface} trigger="Modifica la ricetta" title="Modifica la ricetta" onOpen={() => modifica(ricetta)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!bozza.nome.trim() || !bozza.guarnizione.trim()}
          onClick={() => { salva(bozza); chiudi() }}>Salva</Button>
      </>}>
      <TextInput label="Cocktail" surface={surface} autoComplete="off" value={bozza.nome}
        onChange={event => modifica({ ...bozza, nome: event.target.value })} />
      <TextInput label="Guarnizione" surface={surface} autoComplete="off" value={bozza.guarnizione}
        onChange={event => modifica({ ...bozza, guarnizione: event.target.value })} />
    </Modal>
    <output>{ricetta.nome} · {ricetta.guarnizione}</output>
  </>
}
