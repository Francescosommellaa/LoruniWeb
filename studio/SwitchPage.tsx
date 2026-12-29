import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { Switch } from '../src/components/Switch'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledComparison } from './DisabledComparison'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'
import './switch-page.css'

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'switch-' + surface
  const [alerts, setAlerts] = useState(false)
  const [result, setResult] = useState('')

  return <section className="input-examples switch-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <div className="switch-sizes">
      {(['Off', 'On'] as const).map(initial =>
        <div key={initial} role="group" aria-label={'Stato iniziale ' + initial}>
          {(['compact', 'default', 'touch', 'large'] as const).map(size => {
            const name = size[0].toUpperCase() + size.slice(1)
            return <Switch key={size} size={size} surface={surface} labelPosition="start"
              label={initial === 'Off' ? name : name + ', inizialmente On'} defaultChecked={initial === 'On'} />
          })}
        </div>)}
    </div>
    <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const names = [data.has('avvisi') && 'Avvisi', data.has('suoni') && 'Suoni'].filter(Boolean)
      setResult(names.join(', ') || 'Nessuna preferenza attiva')
    }} onReset={() => {
      setAlerts(false)
      setResult('')
    }}>
      <h3>Preferenze</h3>
      <Switch id={title + '-avvisi'} surface={surface} label="Avvisi" labelPosition="start"
        checked={alerts} onCheckedChange={setAlerts} name="avvisi" value="si"
        description="Mostra un avviso al termine di ogni preparazione." />
      <Switch surface={surface} label="Suoni" defaultChecked name="suoni" value="si" />
      <Switch surface={surface} label="Vibrazione" name="vibrazione" value="si" disabled />
      <Switch surface={surface} label="Segnale luminoso" name="luce" value="si" disabled defaultChecked />
      <div className="select-actions">
        <Button type="submit" size="small">Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output>{result}</output>
    </form>
  </section>
}

export function SwitchPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Switch</h1>
    <p className="lead">Scatto · Il cursore scorre e il tratto ruota di un quarto di giro. Premi di nuovo durante la corsa per invertire la direzione.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledComparison>
      {props => <>
        <Switch {...props} label="Promemoria" />
        <Switch {...props} label="Notifiche" defaultChecked />
      </>}
    </DisabledComparison>
    <h2>Tema a tre posizioni</h2>
    <p>Prova lo Switch accanto al menu Studio. Il dispositivo segue il tema di sistema, il sole sceglie Chiaro e la luna Scuro. Il cerchio scatta sull’icona scelta. Con Tab raggiungi la selezione e con le frecce la cambi.</p>
    <h2>Prova i due stati</h2>
    <p>La prima colonna parte in Off, la seconda in On. Ogni interruttore è indipendente. Premi sul testo o sulla capsula. Con Tab percorri le taglie di una colonna, con Spazio cambi lo stato.</p>
    <p>In Preferenze cambia Avvisi e Suoni. Verifica mostra le scelte che entrano nel modulo. Ripristina riporta i valori iniziali. La prova rimane sul dispositivo.</p>
    <h2>Proprietà e stati</h2>
    <dl className="input-reference">
      <dt>Off e On</dt>
      <dd>In Off il cursore è a sinistra con un tratto orizzontale. In On è a destra con un tratto verticale. In Avvisi checked controlla la scelta e onCheckedChange riceve il nuovo valore. Suoni parte attivo con defaultChecked.</dd>
      <dt>Dimensioni</dt>
      <dd>size sceglie Compact (36 × 20 px), Default (44 × 24 px), Touch (48 × 28 px) o Large (56 × 32 px). L’area cliccabile comprende tutta la riga.</dd>
      <dt>Testo e superficie</dt>
      <dd>label identifica l’interruttore. labelPosition mette il testo prima (start) o dopo (end) la capsula. description aggiunge un’istruzione. surface adatta il controllo al fondo chiaro o scuro.</dd>
      <dt>Hover, Active e Focus</dt>
      <dd>Passa sulla riga. Il tratto ruota di 18° verso la prossima posizione, con il cursore fermo. Tieni premuto per comprimere solo il cursore al 91%. La capsula resta ferma. Al rilascio il cursore rimbalza come nello Slider e lo scatto si assesta in 340 ms. Tab attiva Impulso Soft. Con movimento ridotto il cambio è immediato.</dd>
      <dt>Disabled</dt>
      <dd>disabled blocca l’interazione. Confronta Vibrazione e Segnale luminoso con Avvisi e Suoni. Negli interruttori bloccati il bordo si fonde con il fondo e il testo si attenua. Posizione e tratto distinguono ancora Off e On.</dd>
      <dt>Modulo</dt>
      <dd>Solo gli interruttori attivi e disponibili trasmettono name e value. form collega un modulo esterno. id, ref, required, eventi e attributi ARIA raggiungono l’input nativo.</dd>
    </dl>
  </article>
}
