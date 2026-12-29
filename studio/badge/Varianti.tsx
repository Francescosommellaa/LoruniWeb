import { Badge } from '../../src/components/Badge'

export function Esempio() {
  return (
    <>
      <Badge>Classico</Badge>
      <Badge variant="accent">Novità</Badge>
      <Badge variant="info">In arrivo</Badge>
      <Badge variant="success">Disponibile</Badge>
      <Badge variant="warning">In esaurimento</Badge>
      <Badge variant="error">Esaurito</Badge>
    </>
  )
}
