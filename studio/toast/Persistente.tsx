import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast preserve trigger={show => <Button onClick={show}>Mostra il promemoria</Button>}>
      Controlla gli ingredienti prima di pubblicare la carta
    </Toast>
  )
}
