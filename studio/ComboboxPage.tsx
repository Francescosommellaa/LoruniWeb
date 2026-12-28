import { useState } from 'react'
import { Martini } from 'lucide-react'
import { choices, cocktails, glasses, ice, ingredientChoices } from './drink-options'
import { Button } from '../src/components/Button'
import { Combobox } from '../src/components/Combobox'
import { Cursor } from '../src/components/cursor/Cursor'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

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
  const [glass, setGlass] = useState('Coppa')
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
      <Combobox surface={surface} label="Cocktail" name="cocktail" icon={<Martini />} required clearable
        placeholder="Cerca un cocktail" description="Scrivi «am» e premi → per completare. Usa ↓ e Invio per scegliere."
        errorMessage="Scegli un cocktail." noResultsMessage="Nessun cocktail trovato." options={cocktails}
        value={drink} onValueChange={next => { setDrink(next); setConfirmed(false) }}
        inputValue={query} onInputValueChange={setQuery} open={open} onOpenChange={setOpen} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
    </form>
    <Combobox surface={surface} size="compact" label="Ghiaccio" fullWidth={false}
      defaultValue="Cubetti" options={ice} autoComplete={false} />
    <Combobox surface={surface} size="default" label="Bicchiere" value={glass} options={glasses}
      filter={(item, text) => item.label.toLowerCase().startsWith(text.toLowerCase())}
      onValueChange={setGlass} invalid={glass === 'Coppa'} errorMessage="Scegli un calice o un tumbler." />
    <Combobox surface={surface} size="large" label="Ingredienti" options={ingredients}
      placeholder="Cerca un ingrediente" clearable description="Prova «cafe» oppure scorri la lista." />
    <Combobox surface={surface} label="Guarnizione" defaultValue="Menta" options={ingredients} disabled />
    <div className="select-example">
      <Combobox surface={surface} label="Distillato" loading={loading} options={spirits} loadOptions={findSpirits}
        description="Ricerca asincrona simulata. Scrivi «g» e sostituiscila subito con «ru»." />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Combobox surface={surface} label="Abbinamento" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </section>
}

export function ComboboxPage() {
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Combobox</h1>
    <p className="lead">Assistita · Cerca una voce e scegli dall’elenco. Il suggerimento completa il testo solo quando lo chiedi.</p>
    <Cursor enabled className="input-study">
      <Examples surface="light" />
      <Examples surface="dark" />
    </Cursor>
    <h2>Prova la ricerca</h2>
    <p>In Cocktail scrivi «am». La freccia destra completa Americano se il cursore è in fondo. Prova Verifica prima di scegliere. Per confermare usa le frecce verticali e Invio oppure tocca una voce. La verifica resta in questa pagina.</p>
    <p>Cerca «bollicine» per trovare Spritz. Con Esc, Tab o un clic fuori dal campo ritrovi la scelta precedente. Tab prosegue al controllo successivo. La croce cancella anche la selezione.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Campo</dt>
      <dd>label dà il nome al campo, placeholder suggerisce cosa cercare e description spiega il gesto. icon aggiunge un simbolo. surface sceglie il fondo.</dd>
      <dt>Dimensioni</dt>
      <dd>size usa Compact in Ghiaccio, Default in Bicchiere, Touch in Cocktail e Large in Ingredienti. Touch è la misura iniziale. Ghiaccio disattiva fullWidth.</dd>
      <dt>Opzioni</dt>
      <dd>Ogni voce di options ha value univoco e label. Può avere icon, keywords e disabled. Un gruppo riunisce label e options. La ricerca privilegia le iniziali e ignora accenti e maiuscole.</dd>
      <dt>Ricerca</dt>
      <dd>inputValue e onInputValueChange controllano il testo. In Ghiaccio autoComplete è spento. In Bicchiere filter limita la ricerca alle iniziali. Con filter disattivato fornisci risultati già filtrati.</dd>
      <dt>Scelta e apertura</dt>
      <dd>Ghiaccio parte da defaultValue. Cocktail usa value e onValueChange per la scelta, open e onOpenChange per il menu. clearable abilita la cancellazione.</dd>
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
      <dd>La Coppa è selezionata e il campo segnala un errore con invalid ed errorMessage. Apri il menu e scegli Calice per risolverlo.</dd>
      <dt>Disabled e Loading</dt>
      <dd>Guarnizione è disabilitato. Distillato usa loadOptions e mostra solo l’ultima risposta. Il pulsante mantiene loading attivo finché vuoi.</dd>
      <dt>Empty e No results</dt>
      <dd>Abbinamento mostra emptyMessage. Scrivi «zzz» in Cocktail per vedere noResultsMessage.</dd>
    </dl>
    <h2>Stati delle opzioni</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>Confronta una voce a riposo, al passaggio e durante la pressione. La parte trovata ha più peso.</dd>
      <dt>Selected, Selected + Hover e Selected + Active</dt>
      <dd>Riapri Cocktail dopo la scelta. Colore e spunta restano visibili anche quando passi o premi sulla voce.</dd>
      <dt>Focus e Disabled</dt>
      <dd>Le frecce spostano il contorno senza cambiare la scelta e saltano Negroni, che è disabilitato.</dd>
    </dl>
  </article>
}
