import { Griglia, Cella } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  const edge = { boxShadow: 'inset 0 0 0 var(--dimensions-border-default) var(--griglia-accent)' }
  return (
    <Griglia surface={surface} columns={12} rows={3}>
      <Cella column="1 / 4" row="1 / 3" solid style={edge}>1</Cella>
      <Cella column="3 / 6" row="2 / 4" solid style={edge}>2</Cella>
      <Cella column="5 / 10" row="2 / 4" solid style={{ ...edge, paddingRight: '20%' }}>
        <span className="type-brand-editorial-m">Luna</span>
      </Cella>
      <Cella column="9 / 12" row="1 / 4" solid style={edge}>3</Cella>
      <Cella column="11 / 13" row="1 / 3" solid style={edge}>4</Cella>
    </Griglia>
  )
}
