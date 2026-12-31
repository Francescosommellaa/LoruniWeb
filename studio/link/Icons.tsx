import { ArrowRight } from 'lucide-react'
import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <>
      <Link href="https://example.invalid/lista" rel="noreferrer" icon={ArrowRight} iconPosition="start">Lista</Link>
      <Link href="https://example.invalid/ricetta" rel="noreferrer" icon={ArrowRight}>Ricetta</Link>
    </>
  )
}
