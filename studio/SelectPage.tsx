import { useSurface } from './theme'
import { useState } from 'react'
import { BadgeCheck, ConciergeBell, UserRound, Users } from 'lucide-react'
import { choices } from './drink-options'
import { Button } from '../src/components/Button'
import { Cursor } from '../src/components/cursor/Cursor'
import { Select } from '../src/components/Select'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

const roles = [
  { label: 'Servizio', options: [
    { label: 'Barista', value: 'barista', icon: <UserRound /> },
    { label: 'Responsabile', value: 'responsabile', icon: <BadgeCheck />, disabled: true },
    { label: 'Sala', value: 'sala', icon: <ConciergeBell /> },
  ] },
  { label: 'Supporto', options: choices('Accoglienza', 'Magazzino') },
]
const rates = choices('4%', '5%', '10%', '22%')
const shifts = choices('Mattina', 'Pomeriggio', 'Sera')
const slots = choices(
  '17:00', '17:30 · Preparazione del banco prima dell’apertura',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
  '23:00', '23:30', '00:00', '00:30', '01:00', '01:30',
)
const languages = choices('Italiano', 'Inglese')
const locations = choices('Centro', 'Porto', 'Collina')

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'select-' + surface
  const [role, setRole] = useState('')
  const [shift, setShift] = useState('Mattina')
  const [loading, setLoading] = useState(true)
  const [confirmed, setConfirmed] = useState(false)
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <form className="select-example" onSubmit={event => {
      event.preventDefault()
      setConfirmed(true)
    }} onReset={() => {
      setRole('')
      setConfirmed(false)
    }}>
      <Select surface={surface} label="Ruolo" name="ruolo" icon={<Users />} required clearable
        placeholder="Scegli un ruolo" description="Seleziona un ruolo di servizio o supporto."
        errorMessage="Scegli un ruolo." value={role} options={roles}
        onValueChange={next => { setRole(next); setConfirmed(false) }} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
    </form>
    <Select surface={surface} size="compact" label="Aliquota IVA" fullWidth={false}
      defaultValue="10%" options={rates} />
    <Select surface={surface} size="default" label="Turno" value={shift} options={shifts}
      onValueChange={setShift} invalid={shift === 'Mattina'} errorMessage="Scegli Pomeriggio o Sera." />
    <Select surface={surface} size="large" label="Fascia oraria" options={slots}
      placeholder="Scegli un orario" clearable />
    <Select surface={surface} label="Lingua" defaultValue="Italiano" options={languages} disabled />
    <div className="select-example">
      <Select surface={surface} label="Sede" loading={loading} options={locations} />
      <Button variant="secondary" size="small" onClick={() => setLoading(!loading)}>
        {loading ? 'Mostra le opzioni' : 'Simula il caricamento'}
      </Button>
    </div>
    <Select surface={surface} label="Reparto" options={[]} emptyMessage="Nessun reparto disponibile." />
  </section>
}

export function SelectSample(props: ExampleProps) {
  return <Select {...props} label="Lingua del menu" defaultValue="Italiano" options={languages} />
}

export function SelectPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Select</h1>
    <p className="lead">Sospesa · Usa Select per poche opzioni definite, come un ruolo o un’aliquota IVA. Il campo non è editabile. Una lettera porta alla voce corrispondente senza filtrare l’elenco.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={SelectSample} />

    <h2>Prova la selezione</h2>
    <p>Premi Verifica a campo vuoto. L’asterisco indica che Ruolo è obbligatorio. Scegli Barista, riapri e passa su Sala. Il segno di spunta resta su Barista. Prova la croce per cancellare. La verifica avviene solo in questa pagina.</p>
    <p>Con Tab raggiungi il campo. Apri con Invio o Spazio. Le frecce saltano la voce Responsabile. Premi una lettera per cercare per iniziale, Home o Fine per raggiungere gli estremi. Conferma con Invio o Spazio. Esc, Tab e un tocco esterno chiudono senza confermare.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Campo</dt>
      <dd>label identifica il controllo, placeholder suggerisce la scelta e description dà istruzioni. icon aggiunge un simbolo iniziale. surface sceglie il fondo chiaro o scuro.</dd>
      <dt>Dimensioni</dt>
      <dd>size segue l’altezza del campo. Aliquota IVA usa Compact (32 px), Turno Default (40 px), Ruolo Touch (48 px, predefinita) e Fascia oraria Large (56 px). Aliquota IVA disattiva fullWidth.</dd>
      <dt>Opzioni</dt>
      <dd>Ogni voce di options ha value e label. Può avere icon e disabled. Per creare un gruppo usa label e options. Il menu mostra le etichette lunghe su più righe.</dd>
      <dt>Valore</dt>
      <dd>Aliquota IVA parte da defaultValue. Ruolo usa value e onValueChange. Con clearable la croce riporta al placeholder e comunica una stringa vuota.</dd>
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
      <dd>Il turno di mattina è già selezionato. Il bordo di errore e il messaggio restano visibili anche a menu aperto. Cambia turno per risolvere l’errore. Usa invalid ed errorMessage per segnalare la condizione e spiegarla.</dd>
      <dt>Disabled, Loading ed Empty</dt>
      <dd>disabled esclude Lingua dalla navigazione. In Sede alterna loading e opzioni disponibili. In Reparto emptyMessage spiega perché l’elenco è vuoto.</dd>
    </dl>
    <h2>Stati delle opzioni</h2>
    <dl className="input-reference">
      <dt>Default, Hover e Active</dt>
      <dd>La superficie cambia al passaggio e alla pressione. Quando allontani il puntatore torna neutra.</dd>
      <dt>Selected, Selected + Hover e Selected + Active</dt>
      <dd>Il testo nel colore del marchio e la spunta rimangono visibili anche al passaggio e durante la pressione.</dd>
      <dt>Focus e Disabled</dt>
      <dd>Il contorno indica dove sei con la tastiera. La spunta indica la scelta confermata. Responsabile è disabilitato e non si può scegliere.</dd>
    </dl>
  </article>
}
