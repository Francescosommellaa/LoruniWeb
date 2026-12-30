import { useState } from 'react'
import { Martini } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { MultiSelect } from '../../src/components/MultiSelect'
import { cocktails, glasses } from '../drink-options'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [drinks, setDrinks] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [glass, setGlass] = useState(['Coppa'])
  const [confirmed, setConfirmed] = useState(false)
  return <>
    <MultiSelect surface={surface} size="default" label="Bicchieri" value={glass} options={glasses}
      filter={(item, text) => item.label.toLowerCase().startsWith(text.toLowerCase())}
      onValueChange={setGlass} minSelected={1} invalid={glass.includes('Coppa')} clearable
      description="Mantieni almeno un bicchiere." errorMessage="Aggiungi un altro bicchiere e togli la coppa." />
    <form className="select-example" onSubmit={event => {
      event.preventDefault()
      setConfirmed(true)
    }} onReset={() => {
      setDrinks([])
      setQuery('')
      setOpen(false)
      setConfirmed(false)
    }}>
      <MultiSelect surface={surface} label="Cocktail" name="cocktail" icon={<Martini />} required clearable
        placeholder="Cerca un cocktail" description="Scegli uno o due cocktail. Prova «am», poi →, ↓ e Invio."
        errorMessage="Scegli almeno un cocktail." noResultsMessage="Nessun cocktail trovato." options={cocktails}
        value={drinks} onValueChange={next => { setDrinks(next); setConfirmed(false) }}
        inputValue={query} onInputValueChange={setQuery} open={open} onOpenChange={setOpen}
        selectAll maxSelected={2} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
    </form>
  </>
}
