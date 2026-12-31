import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast trigger={show => <Button onClick={show}>Aggiungi Luna</Button>}>
      <strong>Luna</strong> aggiunto alla carta
    </Toast>
  )
}
