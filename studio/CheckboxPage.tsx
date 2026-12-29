import { useSurface } from './theme'
import { useRef, useState } from 'react'
import { CircleAlert } from 'lucide-react'
import { Button } from '../src/components/Button'
import { Checkbox } from '../src/components/Checkbox'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './checkbox-page.css'

const garnishes = [
  { label: 'Menta', value: 'menta', disabled: false },
  { label: 'Arancia', value: 'arancia', disabled: false },
  { label: 'Limone', value: 'limone', disabled: true },
]
const initial = ['menta', 'limone']
const available = garnishes.filter(item => !item.disabled)
type Surface = { surface: 'light' | 'dark' }

function GroupExample({ surface }: Surface) {
  const [values, setValues] = useState(initial)
  const [attempted, setAttempted] = useState(false)
  const [result, setResult] = useState('')
  const master = useRef<HTMLInputElement>(null)
  const count = available.filter(item => values.includes(item.value)).length
  const all = count > 0 && count === available.length
  const error = attempted && !count
  const message = 'guarnizioni-' + surface

  return <form className="select-example" onChange={() => setResult('')}
    onInvalid={event => {
      event.preventDefault()
      setAttempted(true)
      if (event.target instanceof HTMLInputElement) event.target.focus()
    }}
    onSubmit={event => {
      event.preventDefault()
      setAttempted(true)
      if (!count) return master.current?.focus()
      const data = new FormData(event.currentTarget).getAll('guarnizione')
      setResult(garnishes.filter(item => data.includes(item.value)).map(item => item.label).join(', '))
    }}
    onReset={() => {
      setValues(initial)
      setAttempted(false)
      setResult('')
    }}>
    <fieldset className="loruni-field" data-surface={surface} data-validation={error ? 'error' : undefined}
      aria-invalid={error || undefined} aria-describedby={error ? message : undefined}>
      <legend>Guarnizioni</legend>
      <Checkbox surface={surface} label="Tutte le guarnizioni" ref={master}
        checked={all} indeterminate={count > 0 && !all} disabled={!available.length}
        onCheckedChange={next => setValues(garnishes.filter(item =>
          item.disabled ? values.includes(item.value) : next).map(item => item.value))} />
      <div className="checkbox-options">
        {garnishes.map(item => <Checkbox key={item.value} surface={surface} {...item}
          name="guarnizione" checked={values.includes(item.value)}
          onCheckedChange={next => setValues(current => next
            ? [...current, item.value] : current.filter(value => value !== item.value))} />)}
      </div>
      <div className="field-status" role={error ? 'alert' : undefined} aria-hidden={!error} id={message}>
        <CircleAlert aria-hidden="true" />Scegli almeno una guarnizione.
      </div>
    </fieldset>
    <Checkbox surface={surface} label="Confermo di aver controllato le guarnizioni disponibili"
      description="La conferma è obbligatoria anche quando scegli tutto."
      required name="conferma" value="si" errorMessage="Conferma le guarnizioni prima di proseguire." />
    <div className="select-actions">
      <Button type="submit" size="small">Verifica</Button>
      <Button type="reset" variant="secondary" size="small">Ripristina</Button>
    </div>
    <output aria-label="Guarnizioni nel modulo">{result}</output>
  </form>
}

function Examples({ surface }: Surface) {
  const title = 'checkbox-' + surface
  const [crushed, setCrushed] = useState(true)
  return <section className="input-examples checkbox-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <div>
      {(['compact', 'default', 'touch', 'large'] as const).map(size =>
        <Checkbox key={size} size={size} surface={surface} label={size[0].toUpperCase() + size.slice(1)}
          defaultChecked={size === 'compact' || size === 'touch'} />)}
    </div>
    <GroupExample surface={surface} />
    <div>
      <h3>Stati particolari</h3>
      <Checkbox surface={surface} disabled label="Non disponibile" />
      <Checkbox surface={surface} disabled indeterminate label="Selezione parziale bloccata" />
      <Checkbox surface={surface} checked={crushed} onCheckedChange={setCrushed}
        invalid={crushed} label="Ghiaccio tritato"
        errorMessage="Togli il ghiaccio tritato per questo bicchiere." />
    </div>
  </section>
}

export function CheckboxSample(props: ExampleProps) {
  return <>
    <Checkbox {...props} label="Scorza" />
    <Checkbox {...props} label="Foglie" defaultChecked />
    <Checkbox {...props} label="Decorazioni" indeterminate />
  </>
}

export function CheckboxPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Checkbox</h1>
    <p className="lead">Elastica · Tieni premuto il quadrato o il testo. Al rilascio cambia la selezione e il quadrato rimbalza. Prova anche Tab e Spazio.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={CheckboxSample} />
    <h2>Selezione collettiva</h2>
    <p>Il trattino indica che è selezionata solo una parte delle guarnizioni disponibili. Premi Tutte le guarnizioni per selezionarle o deselezionarle insieme. Limone resta bloccato ed è escluso dal risultato.</p>
    <p>Togli tutte le scelte e premi Verifica. Il gruppo richiede almeno una guarnizione e la conferma ha un errore separato. Ripristina riporta il modulo allo stato iniziale. La prova rimane sul dispositivo.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>Selezione</dt>
      <dd>checked controlla la spunta. onCheckedChange comunica il nuovo valore. Per lasciare la scelta al campo, imposta solo defaultChecked come negli esempi delle taglie.</dd>
      <dt>Unchecked, Checked e Indeterminate</dt>
      <dd>Il quadrato vuoto indica una scelta libera. La spunta conferma la selezione. indeterminate mostra il trattino e mantiene il valore di checked per il modulo.</dd>
      <dt>Dimensioni</dt>
      <dd>size sceglie Compact (16 px), Default (20 px), Touch e Large (24 px). Le aree misurano almeno 32, 40, 48 e 56 px. Al tocco il minimo sale a 48 px.</dd>
      <dt>Superficie e testo</dt>
      <dd>surface adatta il contrasto al fondo chiaro o scuro. label è cliccabile anche su più righe. description aggiunge un’istruzione.</dd>
      <dt>Default, Hover, Active e Focus</dt>
      <dd>Dal fondo neutro passa sul controllo e tieni premuto fino al 91%. Al cambio il quadrato passa dal 76% al 111% e torna al 100% in 340 ms. Tab attiva Impulso Soft. Con movimento ridotto resta il contorno e il cambio è immediato.</dd>
      <dt>Modulo</dt>
      <dd>name e value identificano ogni scelta inviata. form collega un modulo esterno. required rende obbligatoria la singola casella. disabled la esclude dalle azioni e dai dati.</dd>
      <dt>Validazione e accessibilità</dt>
      <dd>invalid segnala un errore esplicito. errorMessage indica come correggerlo. id, ref, aria-describedby ed eventi nativi raggiungono l’input.</dd>
    </dl>
  </article>
}
