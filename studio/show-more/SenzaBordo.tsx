import { ShowMore } from '../../src/components/ShowMore'

export function Esempio() {
  return (
    <div>
      <p>Pompelmo rosa, lime, zenzero, miele e soda.</p>
      <ShowMore borderless moreLabel="Mostra altri 3 ingredienti">
        <p>Rosmarino, pepe rosa e sale marino.</p>
      </ShowMore>
    </div>
  )
}
