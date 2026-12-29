import { useSurface } from './theme'
import { useRef, useState } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { FieldValidation } from '../src/components/Field'
import { Textarea } from '../src/components/Textarea'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'textarea-' + surface
  const edited = useRef(false)
  const [ingredients, setIngredients] = useState('Pompelmo rosa\nTimo\nLime\nSoda')
  const [validation, setValidation] = useState<FieldValidation>({ state: 'neutral' })

  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <Textarea surface={surface} label="Messaggio" placeholder="Descrivi il tuo cocktail ideale"
      required minLength={10} maxLength={500} showCount spellCheck
      helperText="Scrivi almeno 10 caratteri." validation={validation}
      onChange={() => {
        edited.current = true
        setValidation({ state: 'neutral' })
      }}
      onBlur={event => {
        if (!edited.current) return
        const { valid, valueMissing } = event.currentTarget.validity
        setValidation(valid ? { state: 'success', message: 'Lunghezza corretta.' }
          : { state: 'error', message: valueMissing ? 'Inserisci un messaggio.' : 'Completa il messaggio fino a 10 caratteri.' })
      }} />
    <Textarea surface={surface} label="Ingredienti" minRows={2} maxRows={5} spellCheck={false}
      value={ingredients} onChange={event => setIngredients(event.target.value)}
      helperText="Aggiungi un ingrediente per riga." />
    <Textarea surface={surface} label="Indirizzo" name="street-address" autoComplete="street-address"
      placeholder="Via delle Arance, 8" minRows={2} showCount />
    <Textarea surface={surface} label="In sola lettura" readOnly minRows={2} maxRows={3}
      defaultValue={'Raffredda il bicchiere.\nAggiungi il ghiaccio.\nVersa il succo di pompelmo.\nCompleta con la soda.\nGuarnisci con il timo.'} />
    <Textarea surface={surface} label="Disabilitato" disabled minRows={2} defaultValue="Ricetta in preparazione" />
  </section>
}

export function TextareaSample(props: ExampleProps) {
  return <Textarea {...props} label="Preparazione" minRows={2} defaultValue="Mescola con ghiaccio." showCount maxLength={120} />
}

export function TextareaPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Textarea</h1>
    <p className="lead">Elastica · Scrivi o incolla più righe, poi cancellale. Il campo segue il testo. Prova sui due fondi con dati di fantasia. L’asterisco indica un campo obbligatorio.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={TextareaSample} />

    <h2>Prova la validazione</h2>
    <p>Passa con Tab senza scrivere per lasciare il campo neutro. Scrivi “Lime” in Messaggio e premi Tab. Torna indietro con Maiusc + Tab, aggiungi “ e zenzero” e premi di nuovo Tab. La conferma riguarda la lunghezza. Appena modifichi il testo, il campo torna neutro.</p>

    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Field</dt>
      <dd>La label resta visibile quando il placeholder scompare. Field collega helperText e messaggi al controllo e indica l’obbligatorietà con required.</dd>
      <dt>Superficie</dt>
      <dd>surface accetta light e dark. Come in Input, il testo è in Arimo a 16 px con interlinea di 24 px. Il raggio resta di 12 px anche quando il campo cresce. Lo spazio interno è di 12 px ai lati e 10 px sopra e sotto.</dd>
      <dt>Righe</dt>
      <dd>minRows e maxRows partono da 3 e 8. Ingredienti varia da 2 a 5. Anche il testo che va a capo quando restringi la finestra occupa una nuova riga.</dd>
      <dt>Caratteri</dt>
      <dd>minLength e maxLength sono facoltativi. showCount mostra il conteggio in basso a destra, con il limite se presente. Come per i limiti del browser, alcune emoji contano più di una unità.</dd>
      <dt>Valore e tastiera</dt>
      <dd>Usa defaultValue per il testo iniziale oppure value e onChange come in Ingredienti. Puoi passare le proprietà native, tra cui name, autoComplete, inputMode e spellCheck. Il controllo ortografico è attivo in Messaggio e disattivato in Ingredienti.</dd>
      <dt>Validation</dt>
      <dd>Passa a validation uno state neutral, error o success. Per Error e Success aggiungi message. Il bordo di stato e il messaggio rimangono visibili anche al passaggio e al focus.</dd>
    </dl>

    <h2>Stati e combinazioni</h2>
    <dl className="input-reference">
      <dt>Default e Hover</dt>
      <dd>Il bordo delicato emerge al passaggio del puntatore. Il cursore Text indica dove scrivere.</dd>
      <dt>Focus e Filled</dt>
      <dd>Con Tab compare Impulso Soft. Al clic o al tocco resta il bordo del campo. Seleziona il testo per provare la tinta di Nebbia nei browser compatibili.</dd>
      <dt>Expanded e Overflow</dt>
      <dd>Aggiungi righe in Ingredienti. Dalla sesta scorri nel campo con i tasti, la rotella o il tocco. Dove supportato compare Brace. Cancella per ridurre l’altezza. Il campo si ridimensiona solo in automatico.</dd>
      <dt>Read only e Disabled</dt>
      <dd>Con readOnly puoi scorrere, selezionare e copiare la ricetta. Tab salta il campo con disabled.</dd>
      <dt>Autofill</dt>
      <dd>Se il browser offre un indirizzo di prova, accettalo in Indirizzo. La compilazione automatica può cambiare i colori del campo e lascia invariata la validazione.</dd>
    </dl>
  </article>
}
