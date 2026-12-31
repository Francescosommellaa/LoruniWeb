import { ShowMore } from '../../src/components/ShowMore'

export function Esempio() {
  return (
    <div>
      <p>Lascia in infusione le foglie di menta nell’acqua fredda per dieci minuti.</p>
      <ShowMore defaultExpanded>
        <p>Filtra l’infuso e versalo sul ghiaccio. Aggiungi il succo di lime e mescola con un cucchiaio lungo.</p>
      </ShowMore>
    </div>
  )
}
