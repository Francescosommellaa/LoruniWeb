import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast variant="warning" trigger={show => <Button onClick={show}>Importa le ricette</Button>}>
      Tre ricette importate. Una è già presente.
    </Toast>
  )
}
