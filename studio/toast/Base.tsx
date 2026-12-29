import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast trigger={show => <Button onClick={show}>Salva la scelta</Button>}>
      Scelta salvata
    </Toast>
  )
}
