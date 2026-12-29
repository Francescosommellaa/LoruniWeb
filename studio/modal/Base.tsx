import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [cocktail, scegli] = useState('Alba')
  const [prossimo, proponi] = useState('Luna')

  return <>
    <Modal surface={surface} trigger="Cambia cocktail" title="Cambia cocktail"
      onOpen={() => proponi(cocktail === 'Alba' ? 'Luna' : 'Alba')}
      actions={chiudi => <>
        <Button variant="outline" onClick={chiudi}>Annulla</Button>
        <Button onClick={() => { scegli(prossimo); chiudi() }}>{'Scegli ' + prossimo}</Button>
      </>}>
      <p>{prossimo} sarà il nuovo cocktail della degustazione. Potrai cambiare di nuovo la scelta.</p>
    </Modal>
    <output>{cocktail}</output>
  </>
}
