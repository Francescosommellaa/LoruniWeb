import { Error } from '../../src/components/Error'
import { Link } from '../../src/components/Link'

export function Esempio() {
  const errore = {
    message: 'La carta non si è caricata.',
    id: 'CARTA-7F2A',
  }

  return (
    <Error error={errore}>
      <Link inline href="https://example.invalid/contatti" rel="noreferrer">Contattaci</Link>
    </Error>
  )
}
