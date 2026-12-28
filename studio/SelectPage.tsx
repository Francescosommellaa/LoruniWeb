import { useState } from 'react'
import { Citrus, Grape, Leaf, Martini, Wine } from 'lucide-react'
import { Button } from '../src/components/Button'
import { Cursor } from '../src/components/cursor/Cursor'
import { Select } from '../src/components/Select'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

const cocktails = [
  { label: 'Aperitivi', options: [
    { value: 'americano', label: 'Americano', icon: <Citrus /> },
    { value: 'negroni', label: 'Negroni', disabled: true, icon: <Martini /> },
    { value: 'spritz', label: 'Spritz', icon: <Wine /> },
  ] },
  { label: 'Analcolici', options: [
    { value: 'menta', label: 'Menta e lime', icon: <Leaf /> },
    { value: 'uva', label: 'Uva e sambuco', icon: <Grape /> },
  ] },
]
function choices(...labels: string[]) {
  return labels.map(label => ({ label, value: label }))
}
const glasses = choices('Coppa', 'Calice', 'Tumbler')
const ice = choices('Senza', 'Cubetti', 'Tritato')
const ingredients = choices(
  'Ananas', 'Arancia rossa con infuso di rosmarino e scorza di limone',
  'Basilico', 'Bergamotto', 'Cannella', 'Cetriolo', 'Chinotto', 'Fragola', 'Ginepro',
  'Lampone', 'Lime', 'Mandarino', 'Menta', 'Pompelmo rosa', 'Ribes', 'Salvia', 'Sambuco', 'Zenzero',
)
const spirits = choices('Gin', 'Rum', 'Tequila')

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'select-' + surface
  const [drink, setDrink] = useState('')
  const [glass, setGlass] = useState('Coppa')
  const [loading, setLoading] = useState(true)
  const [confirmed, setConfirmed] = useState(false)
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <form className="select-example" onSubmit={event => {
      event.preventDefault()
      setConfirmed(true)
    }} onReset={() => {
      setDrink('')
      setConfirmed(false)
    }}>
      <Select surface={surface} label="Cocktail" name="cocktail" icon={<Martini />} required clearable
        placeholder="Scegli un cocktail" description="Scegli un aperitivo o un analcolico."
        errorMessage="Scegli un cocktail." value={drink} options={cocktails}
        onValueChange={next => { setDrink(next); setConfirmed(false) }} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
    </form>
    <Select surface={surface} size="compact" label="Ghiaccio" fullWidth={false}
      defaultValue="Cubetti" options={ice} />
    <Select surface={surface} size="default" label="Bicchiere" value={glass} options={glasses}
      onValueChange={setGlass} invalid={glass === 'Coppa'} errorMessage="Scegli un calice o un tumbler." />
    <Select surface={surface} size="large" label="Ingredienti" options={ingredients}
      placeholder="Scegli un ingrediente" clearable />
    <Select surface={surface} label="Guarnizione" defaultValue="Menta" options={ingredients} disabled />
    <div className="select-example">
      <Select surface={surface} label="Distillato" loading={loading} options={spirits} />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Select surface={surface} label="Abbinamento" options={[]} emptyMessage="Nessun abbinamento disponibile." />
  </section>
}

export function SelectPage() {
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Select</h1>
    <p className="lead">Sospesa · Scegli una voce dall’elenco. Il menu si apre sopra o sotto il campo, dove trova spazio. Prova gli stessi esempi sui due fondi.</p>
    <Cursor enabled className="input-study">
      <Examples surface="light" />
      <Examples surface="dark" />
    </Cursor>

    <h2>Prova la selezione</h2>
    <p>Premi Verifica a campo vuoto. L’asterisco indica che Cocktail è obbligatorio. Scegli Americano, riapri e passa sopra Spritz. Il segno di spunta resta su Americano. Prova la croce per cancellare. La verifica avviene solo in questa pagina.</p>
    <p>Con Tab raggiungi il campo. Apri con Invio o Spazio. Le frecce saltano Negroni. Premi una lettera per cercare per iniziale, Home o Fine per raggiungere gli estremi. Conferma con Invio o Spazio. Esc, Tab e un tocco esterno chiudono senza confermare.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Campo</dt>
      <dd>label identifica il controllo, placeholder suggerisce la scelta e description dà istruzioni. icon aggiunge un simbolo iniziale. surface sceglie il fondo chiaro o scuro.</dd>
      <dt>Dimensioni</dt>
      <dd>size segue l’altezza del campo. Ghiaccio usa Compact (32 px), Bicchiere Default (40 px), Cocktail Touch (48 px, predefinita) e Ingredienti Large (56 px). Ghiaccio disattiva fullWidth.</dd>
      <dt>Opzioni</dt>
      <dd>Ogni voce di options ha value e label. Può avere icon e disabled. Per creare un gruppo usa label e options. Il menu mostra le etichette lunghe su più righe.</dd>
      <dt>Valore</dt>
      <dd>Ghiaccio parte da defaultValue. Cocktail usa value e onValueChange. Con clearable la croce riporta al placeholder e comunica una stringa vuota.</dd>
      <dt>Modulo</dt>
      <dd>name identifica il valore nel modulo. required richiede una scelta. form collega un modulo esterno. id, ref, autoFocus, onFocus e onBlur riguardano il controllo visibile. aria-describedby aggiunge istruzioni esterne.</dd>
    </dl>

    <h2>Stati del campo</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>A riposo la superficie è neutra. Passa sul campo per vedere il bordo e tieni premuto per intensificarlo.</dd>
      <dt>Focus e Open</dt>
      <dd>Con Tab compare Impulso Soft. Quando il menu è aperto il chevron punta verso l’alto.</dd>
      <dt>Filled e Invalid</dt>
      <dd>In Bicchiere la Coppa è selezionata. Il bordo di errore e il messaggio restano visibili anche a menu aperto. Cambia bicchiere per risolvere l’errore. Usa invalid ed errorMessage per segnalare la condizione e spiegarla.</dd>
      <dt>Disabled, Loading ed Empty</dt>
      <dd>disabled esclude Guarnizione dalla navigazione. In Distillato alterna loading e opzioni disponibili. In Abbinamento emptyMessage spiega perché l’elenco è vuoto.</dd>
    </dl>
    <h2>Stati delle opzioni</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>La superficie cambia al passaggio e alla pressione. Quando allontani il puntatore torna neutra.</dd>
      <dt>Selected, Selected + Hover e Selected + Active</dt>
      <dd>Il testo nel colore del marchio e la spunta rimangono visibili anche al passaggio e durante la pressione.</dd>
      <dt>Focus e Disabled</dt>
      <dd>Il contorno indica dove sei con la tastiera. La spunta indica la scelta confermata. Negroni è disabilitato e non si può scegliere.</dd>
    </dl>
  </article>
}
