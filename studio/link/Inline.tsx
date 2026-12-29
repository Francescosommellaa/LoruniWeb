import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <p>
      Consulta la{' '}
      <Link inline href="https://example.invalid/guida" rel="noreferrer">guida agli ingredienti e alle tecniche di preparazione</Link>.
    </p>
  )
}
