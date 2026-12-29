import { Error } from '../../src/components/Error'

export function Esempio() {
  return (
    <Error variant="card" heading="h3" title="Foto non disponibile"
      description="Puoi comunque leggere gli ingredienti e la preparazione del cocktail." />
  )
}
