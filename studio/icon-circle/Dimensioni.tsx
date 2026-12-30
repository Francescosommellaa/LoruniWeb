import { Martini } from 'lucide-react'
import { IconCircle } from '../../src/components/IconCircle'

export function Esempio() {
  return (
    <>
      <IconCircle icon={Martini} size="small" />
      <IconCircle icon={Martini} />
      <IconCircle icon={Martini} size="large" />
    </>
  )
}
