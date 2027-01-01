import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Apertura({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Modal trigger="Apri esempio" title="Dettagli" surface={surface}
      actions={close => <Button onClick={close}>Chiudi</Button>}>
      <p>Prova il ritorno con Esc. Il focus torna sul pulsante di apertura.</p>
    </Modal>
  </>
}
