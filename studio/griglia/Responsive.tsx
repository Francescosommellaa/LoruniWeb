import { Griglia, Cella } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <Griglia surface={surface} columns={[1, 2, 3]} rows={[6, 3, 2]}>
      {[1, 2, 3, 4, 5, 6].map(n => <Cella key={n}>{n}</Cella>)}
    </Griglia>
  )
}
