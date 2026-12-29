import { ArrowRight } from 'lucide-react'
import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <>
      <Link href="https://www.w3.org/TR/css-text-3/" rel="noreferrer" icon={ArrowRight} iconPosition="start">Testo CSS</Link>
      <Link href="https://www.w3.org/TR/css-color-4/" rel="noreferrer" icon={ArrowRight}>Colori CSS</Link>
    </>
  )
}
