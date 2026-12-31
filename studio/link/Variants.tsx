import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <>
      <Link href="https://example.invalid/menu" rel="noreferrer">Menu</Link>
      <Link href="https://example.invalid/ricette" rel="noreferrer" underlined>Ricette</Link>
    </>
  )
}
