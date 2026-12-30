import { Laugh } from 'lucide-react'
import { IconCircle } from '../../src/components/IconCircle'

export function Esempio() {
  return (
    <>
      <IconCircle icon={Laugh} variant="success" aria-label="Giudizio molto positivo" />
      <IconCircle icon={Laugh} variant="success" solid aria-label="Giudizio molto positivo selezionato" />
    </>
  )
}
