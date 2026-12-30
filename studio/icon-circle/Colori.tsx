import { CircleAlert, CircleCheck, Clock, Info, TriangleAlert } from 'lucide-react'
import { IconCircle } from '../../src/components/IconCircle'

export function Esempio() {
  return (
    <>
      <IconCircle icon={Clock} aria-label="In attesa" />
      <IconCircle icon={Info} variant="info" aria-label="Informazioni" />
      <IconCircle icon={CircleCheck} variant="success" aria-label="Confermato" />
      <IconCircle icon={TriangleAlert} variant="warning" aria-label="Attenzione" />
      <IconCircle icon={CircleAlert} variant="error" aria-label="Errore" />
    </>
  )
}
