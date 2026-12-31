import { Griglia, Cella, PaginaGriglia } from '../../src/components/Griglia'

export function Esempio({ surface }: { surface: 'light' | 'dark' }) {
  return (
    <PaginaGriglia>
      <Griglia surface={surface} columns={1} rows={1} dashed cross>
        <Cella><span className="type-brand-editorial-m">Luna</span></Cella>
      </Griglia>
    </PaginaGriglia>
  )
}
