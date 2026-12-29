import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <>
      <Link disabled href="https://www.w3.org/TR/css-fonts-4/" rel="noreferrer">Font CSS</Link>
      <Link disabled href="https://www.w3.org/TR/css-sizing-3/" rel="noreferrer" underlined>Dimensioni CSS</Link>
      <Link disabled href="https://www.w3.org/TR/css-text-3/" rel="noreferrer" icon={ArrowRight} iconPosition="start">Testo CSS</Link>
      <Link disabled href="https://www.w3.org/TR/css-animations-1/" rel="noreferrer" target="_blank" icon={ArrowUpRight}>Animazioni CSS</Link>
      <p>Consulta le <Link disabled inline href="https://www.w3.org/TR/css-text-3/" rel="noreferrer">specifiche del W3C sul testo CSS</Link>.</p>
    </>
  )
}
