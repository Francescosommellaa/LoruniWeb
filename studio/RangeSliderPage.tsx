import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { RangeSlider, type RangeValue } from '../src/components/RangeSlider'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './slider-page.css'

const percent = (n: number) => n + '%'
const degrees = (n: number) => n.toLocaleString('it-IT') + ' °C'
const sizes = [['compact', [0, 40]], ['default', [25, 75]], ['touch', [60, 100]], ['large', [0, 100]]] as const
const initial = [25, 75] as const

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'range-slider-' + surface
  const [values, setValues] = useState<RangeValue>(initial)
  const [confirmed, setConfirmed] = useState<RangeValue>(initial)
  const [result, setResult] = useState('')

  return <section className="input-examples slider-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <div className="slider-sizes">
      {sizes.map(([size, range]) => <RangeSlider key={size} size={size} surface={surface}
        label={size[0].toUpperCase() + size.slice(1)} defaultValue={range} formatValue={percent} />)}
      <RangeSlider label="Non disponibile" surface={surface} defaultValue={initial} formatValue={percent} disabled />
    </div>
    <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const intensity = data.getAll('intensita').map(Number).map(percent).join(' – ')
      const temperature = data.getAll('temperatura').map(Number).map(degrees).join(' – ')
      setResult('Intensità ' + intensity + ' · Temperatura ' + temperature)
    }} onReset={() => {
      setValues(initial)
      setConfirmed(initial)
      setResult('')
    }}>
      <h3>Regolazioni</h3>
      <div>
        <RangeSlider label="Intensità" surface={surface} id={title + '-intensita'} name="intensita"
          value={values} onValueChange={next => { setValues(next); setResult('') }} onValueCommit={setConfirmed}
          formatValue={percent} marks={[0, 25, 50, 75, 100]}
          description="Scegli il minimo e il massimo. Puoi fermarti anche tra due tacche." />
        <p className="slider-confirmed">Ultima conferma <strong>{confirmed.map(percent).join(' – ')}</strong></p>
      </div>
      <RangeSlider label="Temperatura" surface={surface} name="temperatura" min={-10} max={10}
        defaultValue={[-2.5, 5]} step={0.1} formatValue={degrees} showLimits onValueChange={() => setResult('')} />
      <RangeSlider label="Volume" surface={surface} name="volume" defaultValue={[20, 60]} formatValue={percent} disabled />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output className="sr-only">{result}</output>
    </form>
    <div className="slider-extra">
      <h3>Estremi coincidenti</h3>
      <RangeSlider label="Luminosità" surface={surface} defaultValue={[50, 50]} formatValue={percent}
        description="Trascina verso sinistra per abbassare il minimo o verso destra per alzare il massimo." />
      <h3>Continuo</h3>
      <RangeSlider label="Luce ambiente" surface={surface} step="any" defaultValue={[20, 80]}
        showValue={false} fullWidth={false} formatValue={n => percent(Math.round(n))} />
    </div>
  </section>
}

export function RangeSliderSample(props: ExampleProps) {
  return <RangeSlider {...props} label="Intervallo" defaultValue={initial} formatValue={percent} />
}

export function RangeSliderPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">RangeSlider</h1>
    <p className="lead">Superficie · Trascina un cursore per cambiare un estremo. Premi sulla traccia per spostare quello più vicino. La fascia scura mostra l’intervallo scelto.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={RangeSliderSample} />
    <h2>Prova i due cursori</h2>
    <p>Con Tab raggiungi prima il minimo e poi il massimo. Le frecce spostano il cursore attivo di un passo. Home ed End lo portano agli estremi della corsa disponibile. I due cursori possono incontrarsi e mantengono lo stesso ordine.</p>
    <p>In Intensità confronta la coppia a lato con l’ultima conferma. In Temperatura scegli un intervallo a cavallo dello zero. Verifica conferma i valori con una spunta. Ripristina riporta le regolazioni ai valori iniziali. La prova rimane sul dispositivo.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>Valori</dt>
      <dd>value controlla la coppia di Intensità. onValueChange la aggiorna durante il gesto, onValueCommit la conferma al rilascio. defaultValue imposta la coppia iniziale di Temperatura.</dd>
      <dt>Scala</dt>
      <dd>min e max delimitano la scala. step definisce il passo, “any” consente una corsa continua. marks aggiunge le tacche. showLimits mostra i valori alle estremità.</dd>
      <dt>Dimensioni</dt>
      <dd>size sceglie Compact (16 px), Default (20 px), Touch (24 px) o Large (32 px). Compact parte dal minimo, Touch arriva al massimo e Large copre l’intera scala. fullWidth occupa lo spazio disponibile.</dd>
      <dt>Testo e unità</dt>
      <dd>label identifica la coppia, description aggiunge una guida e surface adatta i colori al fondo. formatValue indica le unità anche a chi usa un lettore di schermo. Luce ambiente disattiva showValue e fullWidth.</dd>
      <dt>Hover e Active</dt>
      <dd>Passa sulla traccia per schiarire la fascia. Tieni premuto un cursore per comprimerlo al 91%.</dd>
      <dt>Dragging e Focus</dt>
      <dd>Solo il cursore trascinato si allarga e si assesta in 340 ms. Impulso Soft indica quale estremo ha il focus. Con movimento ridotto rimane il contorno e la regolazione è immediata.</dd>
      <dt>Disabled</dt>
      <dd>Confronta Default e Non disponibile. A parità di intervallo i colori distinguono la coppia bloccata. disabled esclude entrambi i valori di Volume dal modulo.</dd>
      <dt>Modulo</dt>
      <dd>name identifica entrambi i numeri. FormData.getAll li restituisce in ordine. form collega un modulo esterno. id identifica il minimo e il suffisso -max distingue il massimo. Ogni cursore ha un nome e limiti propri.</dd>
    </dl>
  </article>
}
