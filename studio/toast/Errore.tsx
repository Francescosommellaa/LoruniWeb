import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast variant="error" trigger={show => <Button onClick={show}>Prova il salvataggio</Button>}>
      Salvataggio non riuscito. Riprova.
    </Toast>
  )
}
