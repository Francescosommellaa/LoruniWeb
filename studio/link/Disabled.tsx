import { Link } from '../../src/components/Link'

export function Esempio() {
  return (
    <>
      <Link disabled href="https://example.invalid/menu" rel="noreferrer">Menu</Link>
      <Link disabled href="https://example.invalid/ricette" rel="noreferrer" underlined>Ricette</Link>
    </>
  )
}
