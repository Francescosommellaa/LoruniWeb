import { useState } from 'react'
import { choices } from '../drink-options'
import { Button } from '../../src/components/Button'
import { Select } from '../../src/components/Select'

const locations = choices('Centro', 'Porto', 'Collina')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [loading, setLoading] = useState(true)
  return <>
    <div className="select-example">
      <Select surface={surface} label="Sede" loading={loading} options={locations} />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Select surface={surface} label="Reparto" options={[]} emptyMessage="Nessun reparto disponibile." />
  </>
}
