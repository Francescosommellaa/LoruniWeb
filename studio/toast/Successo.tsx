import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast variant="success" trigger={show => <Button onClick={show}>Salva la carta</Button>}>
      Carta salvata
    </Toast>
  )
}
