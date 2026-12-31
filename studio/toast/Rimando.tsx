import { Button } from '../../src/components/Button'
import { Link } from '../../src/components/Link'
import { Toast } from '../../src/components/Toast'

export function Esempio() {
  return (
    <Toast trigger={show => <Button onClick={show}>Apri il riepilogo</Button>}>
      Carta aggiornata. <Link inline href="#carta">Consulta la carta</Link>
    </Toast>
  )
}
