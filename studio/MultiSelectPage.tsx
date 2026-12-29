import { useSurface } from './theme'
import { useEffect, useState } from 'react'
import { Martini } from 'lucide-react'
import { Button } from '../src/components/Button'
import { MultiSelect } from '../src/components/MultiSelect'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import { choices, cocktails, glasses, ice, ingredientChoices } from './drink-options'
import './text-input-page.css'
import './select-page.css'

const fruit = ingredientChoices('Café')
const ingredients = Array.from({ length: 300 }, (_, index) => {
  const name = fruit[index % fruit.length].label
  return { value: String(index + 1), label: name + ' · Lotto ' + (Math.floor(index / fruit.length) + 1) }
})
const initial = ingredients.slice(0, 250).map(item => item.value)
const pages = [choices('Gin', 'Rum'), choices('Rum', 'Whisky', 'Tequila')]

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'multiselect-' + surface
  const [drinks, setDrinks] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [glass, setGlass] = useState(['Coppa'])
  const [confirmed, setConfirmed] = useState(false)
  const [page, setPage] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => {
    if (loaded === page) return
    const timer = setTimeout(() => setLoaded(page), 1400)
    return () => clearTimeout(timer)
  }, [page, loaded])

  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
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
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
    </form>
    <MultiSelect surface={surface} size="compact" label="Ghiaccio" fullWidth={false}
      defaultValue={['Cubetti', 'Tritato', 'Senza']} options={ice} autoComplete={false} showSelectedFilter={false}
      selectAll clearable />
    <MultiSelect surface={surface} size="default" label="Bicchieri" value={glass} options={glasses}
      filter={(item, text) => item.label.toLowerCase().startsWith(text.toLowerCase())}
      onValueChange={setGlass} minSelected={1} invalid={glass.includes('Coppa')} clearable
      description="Mantieni almeno un bicchiere." errorMessage="Aggiungi un altro bicchiere e togli la coppa." />
    <MultiSelect surface={surface} size="large" label="Ingredienti" options={ingredients}
      defaultValue={initial} placeholder="Cerca un lotto" clearable selectAll
      description="250 lotti già scelti su 300. Cerca «cafe» o scorri fino in fondo." />
    <MultiSelect surface={surface} label="Guarnizioni" defaultValue={['Menta']} options={fruit} disabled />
    <div className="select-example">
      <MultiSelect surface={surface} label="Distillati" loading={page !== loaded} options={pages[loaded]}
        selectAll clearable description={'Pagina ' + (page + 1) + ' di 2. Scegli una voce per pagina e apri Selezionate.'} />
      <Button variant="secondary" size="small" onClick={() => setPage(1 - page)}>
        {page ? 'Pagina precedente' : 'Pagina successiva'}
      </Button>
    </div>
    <MultiSelect surface={surface} label="Abbinamenti" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </section>
}

export function MultiSelectSample(props: ExampleProps) {
  return <MultiSelect {...props} label="Aromi" defaultValue={['Menta', 'Lime']} options={fruit} />
}

export function MultiSelectPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">MultiSelect</h1>
    <p className="lead">Assistita · Cerca e scegli più voci. Il contatore aggiorna il totale e il menu resta aperto per la scelta successiva.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={MultiSelectSample} />
    <h2>Prova le due viste</h2>
    <p>In Cocktail cerca «bollicine» e scegli Spritz. In Selezionate cerca «spr» e premi la voce per rimuoverla. Con Tab raggiungi i comandi. Esc chiude il menu e conserva le scelte.</p>
    <p>In Distillati, Seleziona risultati aggiunge le voci disponibili della pagina filtrata. Rum compare su entrambe le pagine e conta una volta sola. Deseleziona tutte cancella anche le scelte fuori pagina e fuori filtro. La prova rimane sul dispositivo.</p>
    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Valore</dt>
      <dd>value contiene le chiavi scelte. onValueChange riceve l’elenco aggiornato. Usa defaultValue per le scelte iniziali quando il campo gestisce il valore.</dd>
      <dt>Ricerca</dt>
      <dd>inputValue e onInputValueChange controllano il testo. autoComplete suggerisce il finale. Destra completa, le frecce verticali spostano il focus e Invio cambia la selezione.</dd>
      <dt>Voci</dt>
      <dd>options accetta voci e gruppi. Ogni voce ha value e label. Puoi aggiungere icon, keywords e disabled. filter personalizza la ricerca. In Bicchieri cerca l’inizio del nome.</dd>
      <dt>Azioni</dt>
      <dd>showSelectedFilter rende disponibili Tutte e Selezionate. selectAll aggiunge i risultati in blocco. clearable permette di azzerare il totale. minSelected e maxSelected bloccano le azioni che superano i limiti.</dd>
      <dt>Campo</dt>
      <dd>label identifica il campo, placeholder suggerisce cosa scrivere, icon affianca il testo e description spiega la prova. surface sceglie il fondo. size va da compact a large passando per default e touch. fullWidth occupa lo spazio disponibile.</dd>
      <dt>Modulo</dt>
      <dd>name si ripete per ciascuna chiave scelta. required richiede una scelta. disabled esclude il campo. invalid ed errorMessage mostrano come correggerlo. Prova Verifica e Ripristina.</dd>
      <dt>Menu</dt>
      <dd>open e onOpenChange controllano l’apertura. loading segnala il caricamento. emptyMessage indica un elenco vuoto e noResultsMessage una ricerca senza esito.</dd>
    </dl>
    <h2>Stati del campo</h2>
    <dl className="input-reference">
      <dt>Default, Hover, Active e Focus</dt>
      <dd>Confronta Cocktail a riposo, al passaggio, durante la pressione e con il focus da tastiera.</dd>
      <dt>Typing, Suggestion e Open</dt>
      <dd>Digita «am» e osserva il completamento in linea e il menu aperto. Ghiaccio ha il suggerimento disattivato.</dd>
      <dt>Filled, Invalid e Disabled</dt>
      <dd>Confronta il contatore di Ingredienti, l’errore di Bicchieri e il campo Guarnizioni disabilitato.</dd>
      <dt>Loading, Empty e No Results</dt>
      <dd>Cambia pagina in Distillati e riapri subito. Apri Abbinamenti. Scrivi «zzz» in Cocktail.</dd>
      <dt>Limit Reached e All Selected</dt>
      <dd>In Cocktail cerca «am» per far comparire Seleziona risultati. Con due scelte puoi solo rimuovere voci. In Bicchieri manca Deseleziona tutte perché devi conservarne almeno uno. In Ghiaccio tutte le voci sono già selezionate.</dd>
    </dl>
    <h2>Stati delle opzioni</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>Passa su una voce libera e tieni premuto. Confronta il fondo con le altre voci.</dd>
      <dt>Selected, Selected + Hover e Selected + Active</dt>
      <dd>Ripeti su una voce scelta. La spunta resta visibile fino al rilascio.</dd>
      <dt>Focus da tastiera e Disabled</dt>
      <dd>Le frecce spostano il contorno e saltano Negroni. Le scelte cambiano solo alla conferma.</dd>
    </dl>
  </article>
}
