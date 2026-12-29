import { useSurface } from './theme'
import { useState } from 'react'
import { Wine } from 'lucide-react'
import { choices, cocktails, ingredientChoices } from './drink-options'
import { Button } from '../src/components/Button'
import { Combobox } from '../src/components/Combobox'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

const products = [
  { ...cocktails[0], options: [...cocktails[0].options, ...choices(
    'Bellini', 'Hugo', 'Mimosa', 'Rossini', 'Garibaldi', 'Bicicletta', 'Campari Soda', 'Kir Royal',
  )] },
  { ...cocktails[1], options: [...cocktails[1].options, ...choices(
    'Acqua tonica', 'Aranciata', 'Cedrata', 'Chinotto', 'Ginger beer', 'Limonata', 'Soda', 'Tè freddo',
  )] },
]
const suppliers = choices(
  'Acque Alpine', 'Arco Frutta', 'Bottega del Gusto', 'Caffè del Borgo', 'Cantina Alta', 'Casa Agrumi',
  'Cuore Verde', 'Distilleria del Lago', 'Emporio Sud', 'Fonte Chiara', 'Frutta Viva', 'Ghiaccio Blu',
  'Isola Spezie', 'La Dispensa', 'Mare e Terra', 'Orto Fresco', 'Radici', 'Terra Rossa', 'Vigne Alte', 'Zagara',
)
const wines = choices(
  'Corvina', 'Cabernet', 'Barbera', 'Brunello', 'Chardonnay', 'Dolcetto', 'Fiano', 'Grillo',
  'Merlot', 'Nebbiolo', 'Nero d’Avola', 'Pinot nero', 'Primitivo', 'Riesling', 'Verdicchio',
)
const ingredients = ingredientChoices('Sciroppo al café', 'Café')
const spirits = choices('Gin', 'Rum', 'Tequila', 'Whisky')

// Deliberately finish single-letter searches last, even if cancelled.
async function findSpirits(text: string) {
  await new Promise(resolve => setTimeout(resolve, text.length === 1 ? 900 : 300))
  return spirits.filter(item => item.label.toLowerCase().includes(text.toLowerCase()))
}

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'combobox-' + surface
  const [drink, setDrink] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [wine, setWine] = useState('Corvina')
  const [confirmed, setConfirmed] = useState(false)
  const [loading, setLoading] = useState(false)
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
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
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
    </form>
    <Combobox surface={surface} size="compact" label="Fornitore" fullWidth={false}
      defaultValue="Cuore Verde" options={suppliers} placeholder="Cerca per nome" autoComplete={false} />
    <Combobox surface={surface} size="default" label="Vino" value={wine} options={wines} icon={<Wine />} placeholder="Cerca un vino"
      filter={(item, text) => item.label.toLowerCase().startsWith(text.toLowerCase())}
      onValueChange={setWine} invalid={wine === 'Corvina'} errorMessage="Scegli un altro vino." />
    <Combobox surface={surface} size="large" label="Ingredienti" options={ingredients}
      placeholder="Cerca per nome" clearable description="Prova «cafe» oppure scorri la lista." />
    <Combobox surface={surface} label="Guarnizione" defaultValue="Menta" options={ingredients} disabled />
    <div className="select-example">
      <Combobox surface={surface} label="Distillato" placeholder="Cerca un distillato" loading={loading} options={spirits} loadOptions={findSpirits}
        description="Ricerca asincrona simulata. Scrivi «g» e sostituiscila subito con «ru»." />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Combobox surface={surface} label="Abbinamento" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </section>
}

export function ComboboxSample(props: ExampleProps) {
  return <Combobox {...props} label="Aroma" defaultValue="Menta" options={ingredients} />
}

export function ComboboxPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Combobox</h1>
    <p className="lead">Assistita · Cerca in cataloghi di prodotti, ingredienti e fornitori. Il campo è editabile. Mentre scrivi, la lista si filtra e il completamento predittivo suggerisce il resto del nome.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={ComboboxSample} />
    <h2>Prova la ricerca</h2>
    <p>In Prodotto scrivi «am». Con il cursore in fondo, premi → per completare Americano. Il contorno indica la voce attiva. Premi Invio per confermarla. Puoi anche spostarti con ↑ e ↓ oppure toccare una voce.</p>
    <p>Cerca «bollicine» per trovare Spritz. Con Esc, Tab o un clic fuori dal campo ritrovi la scelta precedente. Tab prosegue al controllo successivo. La croce cancella anche la selezione.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Campo</dt>
      <dd>label dà il nome al campo, placeholder suggerisce cosa cercare e description spiega il gesto. La lente è predefinita. Usa icon per sostituirla come in Vino e surface per scegliere il fondo.</dd>
      <dt>Dimensioni</dt>
      <dd>size usa Compact in Fornitore, Default in Vino, Touch in Prodotto e Large in Ingredienti. Touch è la misura iniziale. Fornitore disattiva fullWidth.</dd>
      <dt>Opzioni</dt>
      <dd>Ogni voce di options ha value univoco e label. Può avere icon, keywords e disabled. Un gruppo riunisce label e options. La ricerca privilegia le iniziali e ignora accenti e maiuscole.</dd>
      <dt>Ricerca</dt>
      <dd>inputValue e onInputValueChange controllano il testo. In Fornitore autoComplete è spento. In Vino filter limita la ricerca ai prefissi. Con filter disattivato fornisci risultati già filtrati.</dd>
      <dt>Scelta e apertura</dt>
      <dd>Fornitore parte da defaultValue. Prodotto usa value e onValueChange per la scelta, open e onOpenChange per il menu. clearable abilita la cancellazione.</dd>
      <dt>Modulo</dt>
      <dd>name identifica la scelta. required richiede una conferma. form collega un modulo esterno. id, ref, autoFocus, onFocus e onBlur riguardano il campo. aria-describedby collega altre istruzioni.</dd>
    </dl>
    <h2>Stati del campo</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>Osserva il bordo a riposo, al passaggio e durante la pressione.</dd>
      <dt>Focus e Open</dt>
      <dd>Tab mostra il contorno. Il chevron ruota quando apri il menu. Il focus resta sul testo.</dd>
      <dt>Typing e Suggestion</dt>
      <dd>La lista segue la digitazione. Il completamento scompare se sposti il cursore o selezioni il testo.</dd>
      <dt>Filled e Invalid</dt>
      <dd>Il vino selezionato è Corvina e il campo segnala un errore con invalid ed errorMessage. Apri il menu e scegli Cabernet per risolverlo.</dd>
      <dt>Disabled e Loading</dt>
      <dd>Guarnizione è disabilitato. Distillato usa loadOptions e mostra solo l’ultima risposta. Il pulsante mantiene loading attivo finché vuoi.</dd>
      <dt>Empty e No results</dt>
      <dd>Abbinamento mostra emptyMessage. Scrivi «zzz» in Prodotto per vedere noResultsMessage.</dd>
    </dl>
    <h2>Stati delle opzioni</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>Confronta una voce a riposo, al passaggio e durante la pressione. La parte trovata ha più peso.</dd>
      <dt>Selected, Selected + Hover e Selected + Active</dt>
      <dd>Riapri Prodotto dopo la scelta. Colore e spunta restano visibili anche quando passi o premi sulla voce.</dd>
      <dt>Focus e Disabled</dt>
      <dd>Le frecce spostano il contorno senza cambiare la scelta e saltano Negroni, che è disabilitato.</dd>
    </dl>
  </article>
}
