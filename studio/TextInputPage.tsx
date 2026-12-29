import { useSurface } from './theme'
import { useState } from 'react'
import { Globe, LockKeyhole, Mail, Moon, Phone, Search, Sun } from 'lucide-react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { FieldValidation } from '../src/components/Field'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import { TextInput } from '../src/components/TextInput'
import './text-input-page.css'

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const [query, setQuery] = useState('')
  const [validation, setValidation] = useState<FieldValidation>({ state: 'neutral' })
  const dark = surface === 'dark'
  const title = 'examples-' + surface

  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>
      {dark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
      {dark ? 'Fondo scuro' : 'Fondo chiaro'}
    </h2>
    <TextInput surface={surface} label="Nome" placeholder="Il tuo nome" autoComplete="given-name" clearable />
    <TextInput surface={surface} type="email" label="Email" startIcon={<Mail />} required
      placeholder="nome@example.org" helperText="Usa un indirizzo di esempio."
      inputMode="email" autoComplete="email" validation={validation}
      onChange={() => setValidation({ state: 'neutral' })}
      onBlur={event => {
        const { valid, valueMissing } = event.currentTarget.validity
        setValidation(valid ? { state: 'success', message: 'Formato corretto.' }
          : { state: 'error', message: valueMissing ? 'Inserisci un indirizzo.' : 'Controlla il formato.' })
      }} />
    <TextInput surface={surface} type="password" label="Password" startIcon={<LockKeyhole />}
      placeholder="Testo di prova" autoComplete="new-password" clearable />
    <TextInput surface={surface} type="tel" size="medium" label="Telefono" startIcon={<Phone />}
      placeholder="+39" autoComplete="tel" inputMode="tel" minLength={5} maxLength={20} />
    <TextInput surface={surface} type="url" size="medium" label="Sito web" endIcon={<Globe />}
      placeholder="https://example.org" autoComplete="url" />
    <TextInput surface={surface} type="search" size="small" label="Cerca" startIcon={<Search />}
      placeholder="Cerca un ingrediente" clearable value={query} onChange={event => setQuery(event.target.value)} />
    <TextInput surface={surface} label="In sola lettura" defaultValue="Vermilion" readOnly clearable />
    <TextInput surface={surface} label="Disabilitato" defaultValue="Vermilion" disabled clearable />
  </section>
}

export function TextInputSample(props: ExampleProps) {
  return <TextInput {...props} label="Ricerca" startIcon={<Search />} defaultValue="Vermilion" />
}

export function TextInputPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Text Input</h1>
    <p className="lead">Superficie · Scrivi, seleziona e cancella il testo sui due fondi. Prova con dati di fantasia. L’asterisco indica un campo obbligatorio.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={TextInputSample} />

    <h2>Quando mostrare un messaggio</h2>
    <p>Scrivi “aurora” in Email e premi Tab. Il campo segnala l’errore. Correggi con “aurora@example.org” e premi di nuovo Tab. La conferma riguarda solo il formato. L’indirizzo potrebbe anche non esistere.</p>
    <p>Il campo torna neutro appena modifichi il testo. Prova a lasciare Email vuoto o a tornare sul campo dopo l’errore. Il messaggio resta leggibile anche con il contorno di focus.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Type</dt>
      <dd>Text per il nome, Email per l’indirizzo, Password per il testo nascosto, Telephone per il telefono, URL per il sito e Search per la ricerca. Il tipo nativo suggerisce la tastiera al dispositivo.</dd>
      <dt>Size</dt>
      <dd>Small (32 px) per Cerca, Medium (40 px) per Telefono e Sito web, Large (48 px) per gli altri esempi. Large è la misura predefinita per i moduli pubblici.</dd>
      <dt>Superficie</dt>
      <dd>Con surface scegli light o dark. Il fondo neutro segue il tema. Testo in Arimo e spazio laterale di 12 px. Il raggio è di 8 px per Small e 12 px per Medium e Large.</dd>
      <dt>Field</dt>
      <dd>La label resta visibile anche quando il placeholder scompare. Premi l’etichetta per entrare nel campo. Field collega helperText e messaggio al controllo tramite id e comunica required al browser.</dd>
      <dt>Icone</dt>
      <dd>startIcon ed endIcon aggiungono un simbolo decorativo all’inizio e alla fine. Prova l’icona iniziale di Telefono e quella finale di Sito web.</dd>
      <dt>Clear</dt>
      <dd>Con clearable, la croce appare solo se c’è testo modificabile. Premi Tab e poi Spazio per svuotare il campo e riprendere a scrivere.</dd>
      <dt>Password visibility</dt>
      <dd>Usa l’occhio per mostrare o nascondere la password. Il testo rimane nello stesso campo. Puoi anche cancellarlo mentre è visibile.</dd>
      <dt>Valori e vincoli</dt>
      <dd>Usa defaultValue per il testo iniziale o value e onChange per controllarlo. Le proprietà native includono name, autoComplete, inputMode, pattern, minLength e maxLength. Telefono accetta da 5 a 20 caratteri se compilato.</dd>
      <dt>Validation</dt>
      <dd>Passa a validation uno state neutral, error o success. Per gli ultimi due aggiungi message. Mantieni lo stato Neutral finché manca un esito. Una riga riservata lascia fermi gli altri campi.</dd>
    </dl>

    <h2>Stati e combinazioni</h2>
    <dl className="input-reference">
      <dt>Default e Hover</dt>
      <dd>Il bordo neutro emerge al passaggio. Error e Success conservano il proprio colore, l’icona e il messaggio.</dd>
      <dt>Focus e Filled</dt>
      <dd>Impulso Soft segue il campo vuoto o compilato. Al passaggio appare il cursore Text sui dispositivi compatibili. Seleziona il testo per provare la tinta di Nebbia dove il browser la consente.</dd>
      <dt>Read only e Disabled</dt>
      <dd>Con readOnly puoi raggiungere il campo e copiare il testo. Con disabled il campo è escluso dalla sequenza di Tab. In entrambi i casi Clear è assente.</dd>
      <dt>Autofill</dt>
      <dd>Se il browser propone un dato di prova, accettalo in Nome o Email. Il browser può cambiare il colore del riempimento. La compilazione da sola non attiva Success.</dd>
    </dl>
  </article>
}
