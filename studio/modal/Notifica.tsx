import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'
import { Toast } from '../../src/components/Toast'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Modal surface={surface} trigger="Prova la notifica" title="Prova la notifica"
      actions={chiudi => <Button onClick={chiudi}>Fine</Button>}>
      <p>Visualizza il nome del prossimo cocktail senza interrompere la degustazione.</p>
      <Toast preserve trigger={mostra => (
        <Button variant="outline" onClick={mostra}>Mostra notifica</Button>
      )}>
        Il prossimo assaggio è Luna.
      </Toast>
    </Modal>
  )
}
