import { Clock, Leaf, Martini } from 'lucide-react'
import { Badge } from '../../src/components/Badge'

export function Esempio() {
  return (
    <>
      <Badge icon={Martini} variant="accent">Aperitivo</Badge>
      <Badge icon={Clock} circularIcon variant="info">Dalle 18</Badge>
      <Badge icon={Leaf} variant="success">Vegetale</Badge>
    </>
  )
}
