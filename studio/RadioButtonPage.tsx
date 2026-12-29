import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { RadioButton, RadioGroup } from '../src/components/RadioButton'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './radio-button-page.css'

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'radio-' + surface
  const [glass, setGlass] = useState('coppa')
  const [result, setResult] = useState('')

  return <section className="input-examples radio-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <RadioGroup surface={surface} label="Formato" name={title + '-formato'} size="compact"
      orientation="horizontal" defaultValue="corto">
      <RadioButton value="corto" label="Corto" />
      <RadioButton value="lungo" label="Lungo" />
    </RadioGroup>
    <RadioGroup surface={surface} label="Bicchiere" name={title + '-bicchiere'}
      value={glass} onValueChange={setGlass} invalid={glass === 'coppa'}
      errorMessage="Per questo cocktail scegli un tumbler.">
      <RadioButton value="coppa" label="Coppa" />
      <RadioButton value="tumbler" label="Tumbler" />
    </RadioGroup>
    <form className="select-example" onChange={() => setResult('')} onReset={() => setResult('')}
      onSubmit={event => {
        event.preventDefault()
        setResult(String(new FormData(event.currentTarget).get('ghiaccio')))
      }}
      onInvalid={event => {
        event.preventDefault()
        event.currentTarget.querySelector<HTMLInputElement>('input:enabled')?.focus()
      }}>
      <RadioGroup surface={surface} label="Ghiaccio" name="ghiaccio" size="touch" required
        description="Scegli una sola opzione." errorMessage="Scegli il tipo di ghiaccio.">
        <RadioButton id={title + '-cubetti'} value="cubetti" label="Cubetti" />
        <RadioButton value="tritato" label="Tritato" disabled />
        <RadioButton value="senza" label="Senza ghiaccio" description="Servito in un bicchiere freddo." />
      </RadioGroup>
      <div className="select-actions">
        <Button type="submit" size="small">Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output>{result && 'Valore nel modulo · ' + result}</output>
    </form>
    <RadioGroup surface={surface} label="Guarnizione" size="large" disabled defaultValue="lime">
      <RadioButton value="lime" label="Lime" />
      <RadioButton value="arancia" label="Scorza di arancia essiccata con un rametto di rosmarino" />
    </RadioGroup>
  </section>
}

export function RadioButtonSample(props: ExampleProps) {
  return <RadioGroup {...props} label="Servizio" defaultValue="tavolo">
    <RadioButton value="tavolo" label="Al tavolo" />
    <RadioButton value="banco" label="Al banco" />
  </RadioGroup>
}

export function RadioButtonPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Radio Button</h1>
    <p className="lead">Nucleo Elastico · Passa da una scelta all’altra. Il nucleo si ritira dal primo cerchio mentre si espande nel secondo.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={RadioButtonSample} />
    <h2>Prova la selezione</h2>
    <p>Usa Tab per entrare nel gruppo e le frecce per cambiare scelta. Spazio seleziona la voce con il focus. Premi di nuovo sulla stessa voce e la selezione rimane.</p>
    <p>In Ghiaccio premi Verifica a gruppo vuoto. Seleziona Cubetti e premi ↓ per saltare Tritato. Verifica mostra il valore del modulo, Ripristina lo svuota. La prova rimane sul dispositivo.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>RadioButton</dt>
      <dd>value identifica la voce. label è cliccabile anche su più righe. description aggiunge un dettaglio. disabled esclude la voce. id, ref, attributi ARIA ed eventi raggiungono l’input nativo.</dd>
      <dt>RadioGroup</dt>
      <dd>label dà il nome al gruppo e description spiega la scelta. In Formato defaultValue imposta la scelta iniziale. In Bicchiere value e onValueChange controllano la selezione.</dd>
      <dt>Dimensioni e disposizione</dt>
      <dd>size va da Compact (Formato, 16 px) a Default (Bicchiere, 20 px), Touch e Large (Ghiaccio e Guarnizione, 24 px). Il nucleo misura metà del diametro. orientation parte da vertical. Formato usa horizontal. surface sceglie il fondo.</dd>
      <dt>Default, Hover, Active e Focus</dt>
      <dd>Passa sulla superficie neutra e tieni premuto per comprimerla al 91%. Il focus da tastiera attiva Impulso Soft.</dd>
      <dt>Checked e Unchecked</dt>
      <dd>Il cerchio selezionato passa dal 76% al 111% e torna al 100% in 340 ms. L’altro resta vuoto. Con movimento ridotto il cambio è immediato.</dd>
      <dt>Disabled e Invalid</dt>
      <dd>disabled può bloccare tutto il gruppo, come in Guarnizione. In Bicchiere scegli Tumbler per correggere l’errore indicato da invalid ed errorMessage.</dd>
      <dt>Modulo</dt>
      <dd>name raggruppa le voci e identifica il valore selezionato. form collega un modulo esterno. required richiede una scelta disponibile nel gruppo.</dd>
    </dl>
  </article>
}
