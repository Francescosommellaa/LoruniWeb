import { ArrowUpRight } from 'lucide-react'
import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <Link href="https://example.invalid/catalogo" rel="noreferrer" target="_blank" icon={ArrowUpRight}>
      Catalogo
    </Link>
  )
}
