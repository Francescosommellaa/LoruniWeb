import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { NumberInput } from '../../src/components/NumberInput'

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
const iniziale = 0.2

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [prezzo, setPrezzo] = useState<number | null>(iniziale)
  const [confermato, setConfermato] = useState<number | null>(iniziale)
  const [esito, setEsito] = useState('')

  return <form onChange={() => setEsito('')} onSubmit={event => {
    event.preventDefault()
    const dati = new FormData(event.currentTarget)
    setEsito(euro.format(Number(dati.get('prezzo'))) + ' · Bicchieri ' + dati.get('bicchieri'))
  }} onReset={() => {
    setPrezzo(iniziale)
    setConfermato(iniziale)
    setEsito('')
  }}>
    <NumberInput surface={surface} label="Prezzo" name="prezzo" required min={0} step={0.1}
      value={prezzo} onValueChange={value => { setPrezzo(value); setEsito('') }}
      onValueCommit={setConfermato} clearable format="currency" currency="EUR" placeholder="0,00"
      description={'Ultima conferma ' + (confermato === null ? '—' : euro.format(confermato))} />
    <NumberInput surface={surface} label="Bicchieri" name="bicchieri" required mode="contatore"
      defaultValue={2} min={0} max={5} repeatOnHold onValueChange={() => setEsito('')}
      description="Da 0 a 5. Tieni premuto per cambiare più volte." />
    <NumberInput surface={surface} label="Non disponibile" name="escluso" disabled
      mode="contatore" defaultValue={2} description="Articolo escluso dal conteggio." />
    <div>
      <Button type="submit" size="small" confirmed={!!esito}>Verifica</Button>
      <Button type="reset" variant="outline" size="small">Ripristina</Button>
    </div>
    <output className="sr-only">{esito}</output>
  </form>
}
