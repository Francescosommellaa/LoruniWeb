import { Griglia, Cella } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <Griglia surface={surface} columns={[1, 2, 3]} rows={[6, 3, 2]}>
      <Cella column={[1, '1 / 3', '1 / 3']} row={['1 / 3', 1, 1]} solid>1 + 2</Cella>
      <Cella>3</Cella>
      <Cella>4</Cella>
      <Cella column={[1, '1 / 3', '2 / 4']} row={['5 / 7', 3, 2]} solid>5 + 6</Cella>
    </Griglia>
  )
}
