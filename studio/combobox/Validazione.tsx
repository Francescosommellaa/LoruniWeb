import { Wine } from 'lucide-react'
import { useState } from 'react'
import { choices, cocktails } from '../drink-options'
import { Button } from '../../src/components/Button'
import { Combobox } from '../../src/components/Combobox'

const wines = choices(
  'Corvina', 'Cabernet', 'Barbera', 'Brunello', 'Chardonnay', 'Dolcetto', 'Fiano', 'Grillo',
  'Merlot', 'Nebbiolo', 'Nero d’Avola', 'Pinot nero', 'Primitivo', 'Riesling', 'Verdicchio',
)
const products = [
  { ...cocktails[0], options: [...cocktails[0].options, ...choices(
    'Bellini', 'Hugo', 'Mimosa', 'Rossini', 'Garibaldi', 'Bicicletta', 'Campari Soda', 'Kir Royal',
  )] },
  { ...cocktails[1], options: [...cocktails[1].options, ...choices(
    'Acqua tonica', 'Aranciata', 'Cedrata', 'Chinotto', 'Ginger beer', 'Limonata', 'Soda', 'Tè freddo',
  )] },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [drink, setDrink] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [wine, setWine] = useState('Corvina')
  const [confirmed, setConfirmed] = useState(false)
  return <>
    <Combobox surface={surface} size="default" label="Vino" value={wine} options={wines} icon={<Wine />} placeholder="Cerca un vino"
      filter={(item, text) => item.label.toLowerCase().startsWith(text.toLowerCase())}
      onValueChange={setWine} invalid={wine === 'Corvina'} errorMessage="Scegli un altro vino." />
    <form className="select-example" onSubmit={event => {
      event.preventDefault()
      setConfirmed(true)
    }} onReset={() => {
      setDrink('')
      setQuery('')
      setOpen(false)
      setConfirmed(false)
    }}>
      <Combobox surface={surface} label="Prodotto" name="prodotto" required clearable
        placeholder="Cerca un prodotto" description="Scrivi «am», premi → per completare e Invio per confermare."
        errorMessage="Scegli un prodotto." noResultsMessage="Nessun prodotto trovato." options={products}
        value={drink} onValueChange={next => { setDrink(next); setConfirmed(false) }}
        inputValue={query} onInputValueChange={setQuery} open={open} onOpenChange={setOpen} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
    </form>
  </>
}
