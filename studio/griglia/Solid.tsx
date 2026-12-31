import { Griglia, Cella } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <Griglia surface={surface} columns={3} rows={2}>
      <Cella column="1 / 3" solid>1 + 2</Cella>
      <Cella>3</Cella>
      <Cella>4</Cella>
      <Cella column="2 / 4" solid>5 + 6</Cella>
    </Griglia>
  )
}
