import { Badge } from '../../src/components/Badge'

export function Esempio() {
  return (
    <>
      <Badge solid>Classico</Badge>
      <Badge solid variant="accent">Novità</Badge>
      <Badge solid variant="info">In arrivo</Badge>
      <Badge solid variant="success">Disponibile</Badge>
      <Badge solid variant="warning">In esaurimento</Badge>
      <Badge solid variant="error">Esaurito</Badge>
    </>
  )
}
