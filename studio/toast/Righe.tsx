import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast duration={8000} trigger={show => <Button onClick={show}>Aggiorna la carta</Button>}>
      Carta aggiornata. I cocktail senza alcol ora sono raccolti in una sezione dedicata.
    </Toast>
  )
}
