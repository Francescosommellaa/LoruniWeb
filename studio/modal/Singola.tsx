import { Button } from '../../src/components/Button'
import { Modal } from '../../src/components/Modal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Modal surface={surface} trigger="Scopri il ghiaccio" title="Ghiaccio cristallino"
      actions={chiudi => <Button onClick={chiudi}>Ho capito</Button>}>
      <p>Un cubo grande espone meno superficie al liquido rispetto a tanti cubetti dello stesso peso. Si scioglie più lentamente e diluisce meno il cocktail.</p>
    </Modal>
  )
}
