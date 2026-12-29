import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { Slider } from '../src/components/Slider'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './slider-page.css'

const percent = (n: number) => n + '%'
const degrees = (n: number) => n.toLocaleString('it-IT') + ' °C'
const sizes = [['compact', 0], ['default', 60], ['touch', 75], ['large', 100]] as const

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'slider-' + surface
  const [intensity, setIntensity] = useState(50)
  const [confirmed, setConfirmed] = useState(50)
  const [result, setResult] = useState('')
  return <section className="input-examples slider-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <div className="slider-sizes">
      {sizes.map(([size, value]) => <Slider key={size} size={size} surface={surface}
        label={size[0].toUpperCase() + size.slice(1)} defaultValue={value} formatValue={percent} />)}
      <Slider label="Non disponibile" surface={surface} defaultValue={60} formatValue={percent} disabled />
    </div>
    <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      setResult('Intensità ' + percent(Number(data.get('intensita'))) + ' · Temperatura ' + degrees(Number(data.get('temperatura'))))
    }} onReset={() => {
      setIntensity(50)
      setConfirmed(50)
      setResult('')
    }}>
      <h3>Regolazioni</h3>
      <div>
        <Slider label="Intensità" surface={surface} name="intensita" id={title + '-intensita'}
          description="Tra una tacca e l’altra puoi scegliere ogni punto percentuale."
          value={intensity} onValueChange={setIntensity} onValueCommit={setConfirmed}
          formatValue={percent} marks={[0, 25, 50, 75, 100]} />
        <p className="slider-confirmed">Ultima conferma <strong>{percent(confirmed)}</strong></p>
      </div>
      <Slider label="Temperatura" surface={surface} name="temperatura"
        min={-10} max={10} step={0.1} defaultValue={-2.5} formatValue={degrees} showLimits />
      <Slider label="Volume" surface={surface} name="volume" defaultValue={60} formatValue={percent} disabled />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output className="sr-only">{result}</output>
    </form>
    <div className="slider-extra">
      <h3>Continuo</h3>
      <Slider label="Luce ambiente" surface={surface} step="any" defaultValue={65}
        showValue={false} fullWidth={false} formatValue={n => percent(Math.round(n))} />
    </div>
  </section>
}

export function SliderSample(props: ExampleProps) {
  return <Slider {...props} label="Livello" defaultValue={60} formatValue={percent} />
}

export function SliderPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Slider</h1>
    <p className="lead">Superficie · Trascina il cursore o premi un punto della traccia. Il riempimento segue il gesto e il cursore si assesta al rilascio.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={SliderSample} />
    <h2>Prova la regolazione</h2>
    <p>In Intensità confronta il valore accanto alla traccia con l’ultima conferma. Tieni premuta una freccia e rilasciala. Con Home ed End raggiungi i due estremi.</p>
    <p>Porta Temperatura sotto zero. Verifica conferma i valori con una spunta. Ripristina riporta le regolazioni al punto di partenza. La prova rimane sul dispositivo.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>Valore</dt>
      <dd>Intensità usa value e onValueChange per aggiornarsi a ogni variazione. onValueCommit conferma la scelta al termine del gesto. Temperatura parte da defaultValue e si regola a decimi di grado.</dd>
      <dt>Scala</dt>
      <dd>min e max fissano i limiti, step determina il passo. Con step impostato su “any” la corsa è continua. marks aggiunge tacche indipendenti dal passo. showLimits mostra gli estremi.</dd>
      <dt>Dimensioni</dt>
      <dd>size sceglie Compact (16 px), Default (20 px), Touch (24 px) o Large (32 px). Compact parte al minimo (Minimum), Large al massimo (Maximum). fullWidth estende la traccia allo spazio disponibile.</dd>
      <dt>Testo e unità</dt>
      <dd>label identifica il controllo, description lo descrive e surface adatta i colori al fondo. formatValue aggiunge l’unità anche per chi usa un lettore di schermo. Luce ambiente disattiva showValue e fullWidth.</dd>
      <dt>Hover e Active</dt>
      <dd>Al passaggio il riempimento si schiarisce. Premi e tieni fermo il cursore per vederlo comprimersi al 91%.</dd>
      <dt>Dragging e Focus</dt>
      <dd>Il cursore si allarga durante il trascinamento e si assesta in 340 ms. Tab attiva Impulso Soft. Con movimento ridotto rimane il contorno e il valore cambia subito.</dd>
      <dt>Disabled e modulo</dt>
      <dd>Confronta Non disponibile con Default allo stesso valore. disabled blocca Volume e lo esclude dal modulo. name identifica il dato numerico. form collega un modulo esterno. id, ref, eventi e attributi ARIA raggiungono l’input nativo.</dd>
    </dl>
  </article>
}
