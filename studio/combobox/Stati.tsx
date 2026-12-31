import { useState } from 'react'
import { choices } from '../drink-options'
import { Button } from '../../src/components/Button'
import { Combobox } from '../../src/components/Combobox'

const spirits = choices('Gin', 'Rum', 'Tequila', 'Whisky')

async function findSpirits(text: string) {
  await new Promise(resolve => setTimeout(resolve, text.length === 1 ? 900 : 300))
  return spirits.filter(item => item.label.toLowerCase().includes(text.toLowerCase()))
}

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [loading, setLoading] = useState(false)
  return <>
    <div className="select-example">
      <Combobox surface={surface} label="Distillato" placeholder="Cerca un distillato" loading={loading} options={spirits} loadOptions={findSpirits}
        description="Ricerca asincrona simulata. Scrivi «g» e sostituiscila subito con «ru»." />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Combobox surface={surface} label="Abbinamento" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </>
}
