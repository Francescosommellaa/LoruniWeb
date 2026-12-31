import { Error } from '../../src/components/Error'

export function Esempio() {
  return (
    <div style={{ display: 'grid', gap: 'var(--dimensions-spacing-16)' }}>
      <Error size="small">Ricetta non disponibile.</Error>
      <Error size="medium">Ricetta non disponibile.</Error>
      <Error size="large">Ricetta non disponibile.</Error>
    </div>
  )
}
