import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Modal surface={surface} trigger="Consulta la scheda" title="Scheda di Luna" inset
      actions={chiudi => <Button onClick={chiudi}>Fine</Button>}>
      <p className="type-brand-editorial-m">Agrumato, con un finale amaro.</p>
      <p><span className="type-ui-label-m">Ingredienti</span><br />Gin, pompelmo rosa, rosmarino e soda.</p>
      <p><span className="type-ui-label-m">Servizio</span><br />Bicchiere alto, ghiaccio e un rametto di rosmarino.</p>
    </Modal>
  )
}
