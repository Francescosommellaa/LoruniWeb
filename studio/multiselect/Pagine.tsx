import { useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'
import { MultiSelect } from '../../src/components/MultiSelect'
import { choices } from '../drink-options'

const pages = [choices('Gin', 'Rum'), choices('Rum', 'Whisky', 'Tequila')]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [page, setPage] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => {
    if (loaded === page) return
    const timer = setTimeout(() => setLoaded(page), 1400)
    return () => clearTimeout(timer)
  }, [page, loaded])
  return <>
    <div className="select-example">
      <MultiSelect surface={surface} label="Distillati" loading={page !== loaded} options={pages[loaded]}
        selectAll clearable description={'Pagina ' + (page + 1) + ' di 2. Scegli una voce per pagina e apri Selezionate.'} />
      <Button variant="secondary" size="small" onClick={() => setPage(1 - page)}>
        {page ? 'Pagina precedente' : 'Pagina successiva'}
      </Button>
    </div>
    <MultiSelect surface={surface} label="Abbinamenti" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </>
}
