import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Combobox } from '../../src/components/Combobox'
import { Modal } from '../../src/components/Modal'

const opzioni = ['Alba', 'Bosco', 'Luna'].map(nome => ({ value: nome, label: nome }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const campo = useRef<HTMLInputElement>(null)
  const [cocktail, scegli] = useState('')
  const [bozza, modifica] = useState('')

  return <>
    <Modal surface={surface} trigger="Cerca nella carta" title="Scegli un cocktail" initialFocus={campo}
      onOpen={() => modifica(cocktail)}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button disabled={!bozza} onClick={() => { scegli(bozza); chiudi() }}>Scegli</Button>
      </>}>
      <Combobox ref={campo} label="Cocktail" surface={surface} options={opzioni}
        value={bozza} onValueChange={modifica} />
    </Modal>
    <output>{cocktail || 'Nessuna scelta'}</output>
  </>
}
