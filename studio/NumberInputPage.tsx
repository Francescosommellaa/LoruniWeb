import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { NumberInput } from '../src/components/NumberInput'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './slider-page.css'

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
const initialPrice = 0.2
const sizes = ['small', 'medium', 'large'] as const

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'number-' + surface
  const [price, setPrice] = useState<number | null>(initialPrice)
  const [confirmed, setConfirmed] = useState<number | null>(initialPrice)
  const [outside, setOutside] = useState(true)
  const [result, setResult] = useState('')
  return <section className="input-examples slider-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>Fondo {surface === 'light' ? 'chiaro' : 'scuro'}</h2>
    <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setResult(euro.format(Number(data.get('prezzo'))) + ' · Bicchieri ' + data.get('bicchieri'))
    }} onReset={() => {
      setPrice(initialPrice)
      setConfirmed(initialPrice)
      setResult('')
    }}>
      <h3>Superficie</h3>
      <div>
        <NumberInput label="Prezzo" surface={surface} name="prezzo" id={title + '-prezzo'}
          value={price} onValueChange={next => { setPrice(next); setResult('') }} onValueCommit={setConfirmed}
          required min={0} step={0.1} clearable format="currency" currency="EUR" placeholder="0,00"
          description="I pulsanti aggiungono o tolgono 10 centesimi. Puoi scrivere anche 1,25." />
        <p className="slider-confirmed">Ultima conferma <strong>{confirmed === null ? 'Vuoto' : euro.format(confirmed)}</strong></p>
      </div>
      <h3>Contatore</h3>
      <NumberInput label="Bicchieri" surface={surface} mode="contatore" name="bicchieri" required
        defaultValue={2} min={0} max={5} repeatOnHold onValueChange={() => setResult('')}
        description="Da 0 a 5. Tieni premuto per scorrere i valori." />
      <NumberInput label="Non disponibile" surface={surface} mode="contatore" name="escluso" disabled defaultValue={2} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output className="sr-only">{result}</output>
    </form>
    <div className="slider-extra">
      <h3>Numeri e unità</h3>
      <NumberInput label="Temperatura" surface={surface} defaultValue={-4.5} suffix="°C" step={0.5} />
      <NumberInput label="Gradazione" surface={surface} format="percent" defaultValue={12.5}
        min={0} max={100} precision={1} />
      <NumberInput label="Dollari" surface={surface} format="currency" currency="USD" locale="en-US"
        defaultValue={1234.56} step={0.01} showControls={false} description="Usa il punto per i centesimi." />
      <NumberInput label="Tavolo" surface={surface} prefix="N°" min={1} placeholder="Scegli" clearable fullWidth={false} />
      <NumberInput label="In sola lettura" surface={surface} readOnly defaultValue={30} suffix="ml" />
      <NumberInput label="Fuori intervallo" surface={surface} defaultValue={11} min={1} max={10}
        invalid={outside} onValueChange={() => setOutside(false)} errorMessage="Scegli da 1 a 10 porzioni." />
    </div>
    {(['superficie', 'contatore'] as const).map(mode => <div key={mode} className="slider-extra">
      <h3>{mode === 'superficie' ? 'Superficie' : 'Contatore'} · Dimensioni</h3>
      {sizes.map((size, index) => <NumberInput key={size} size={size} mode={mode} surface={surface}
        label={size[0].toUpperCase() + size.slice(1)} defaultValue={index * 25} min={0} max={50} step={5} suffix="ml" />)}
      <NumberInput label="Disabilitato" mode={mode} surface={surface} disabled defaultValue={25} suffix="ml" />
    </div>)}
  </section>
}

export function NumberInputSample(props: ExampleProps) {
  return <>
    <NumberInput {...props} label="Dose" defaultValue={25} suffix="ml" />
    <NumberInput {...props} label="Porzioni" mode="contatore" defaultValue={2} />
  </>
}

export function NumberInputPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Number Input</h1>
    <p className="lead">Scrivi il valore o regolalo un passo alla volta. Superficie lascia spazio al numero. Contatore mette i due comandi a portata di pollice.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={NumberInputSample} />
    <h2>Prova la conferma</h2>
    <p>Scrivi 1,25 in Prezzo e confrontalo con l’ultima conferma. Premi Invio o esci dal campo. Ora scrivi una terza cifra decimale e premi Invio. Escape ripristina il prezzo confermato.</p>
    <p>La spunta conferma i valori del modulo. Ripristina riporta Prezzo e Bicchieri ai valori iniziali.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>Valore</dt>
      <dd>Prezzo usa value e onValueChange. onValueCommit registra la conferma. Bicchieri parte da defaultValue. clearable svuota il campo. Zero resta un numero.</dd>
      <dt>Limiti</dt>
      <dd>min e max fissano Minimum e Maximum. step vale per i pulsanti e le frecce su e giù. precision limita le cifre decimali anche quando incolli. repeatOnHold è attivo solo in Bicchieri.</dd>
      <dt>Aspetto</dt>
      <dd>mode sceglie Superficie o Contatore. size imposta la taglia. Tavolo usa fullWidth disattivato. In Dollari showControls nasconde i pulsanti.</dd>
      <dt>Testi</dt>
      <dd>label identifica il campo. description aggiunge un aiuto. In Tavolo placeholder appare a campo vuoto (Empty). prefix e suffix accompagnano il valore confermato (Filled).</dd>
      <dt>Formato</dt>
      <dd>format sceglie numero, valuta o percentuale. currency indica la valuta. locale stabilisce cifre, separatori e posizione dei simboli.</dd>
      <dt>Default, Hover e Active</dt>
      <dd>Confronta il riposo con il passaggio e la pressione su un solo comando. Al rilascio il segno torna alla sua dimensione. Con movimento ridotto il numero cambia subito.</dd>
      <dt>Focus e Typing</dt>
      <dd>Usa Tab per vedere il contorno. In modifica rimangono le cifre e il separatore locale. Il testo incompleto aspetta la conferma.</dd>
      <dt>Modulo</dt>
      <dd>id collega il campo all’etichetta. name identifica il valore. required rende obbligatoria la compilazione. invalid ed errorMessage mostrano l’errore (Invalid).</dd>
      <dt>Disponibilità</dt>
      <dd>readOnly permette di copiare il valore (Read Only). disabled blocca il controllo e lo esclude dal modulo (Disabled).</dd>
    </dl>
  </article>
}
