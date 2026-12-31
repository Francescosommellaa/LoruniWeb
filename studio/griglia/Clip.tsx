import { Griglia, Cella } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <Griglia surface={surface} columns={3} rows={4}>
      <Cella column={1} row="1 / 3" solid>1</Cella>
      <Cella column={3} row={1}>2</Cella>
      <Cella column={2} row="2 / 4" solid>3</Cella>
      <Cella column={1} row={4}>4</Cella>
      <Cella column={3} row="3 / 5" solid>5</Cella>
    </Griglia>
  )
}
