import { Button } from '../../src/components/Button'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return <Toast trigger={apri => <Button onClick={apri}>Cerca Luna</Button>}
    action={{ label: 'Mostra', onClick: aggiorna => aggiorna('Bergamotto e salvia') }}>
    Ricetta trovata
  </Toast>
}
