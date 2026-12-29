import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { TimePicker } from '../src/components/TimePicker'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'time-' + surface
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  const [review, setReview] = useState('19:30')
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <form className="select-example" onInput={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      setResult(String(new FormData(event.currentTarget).get('orario')))
    }} onReset={() => {
      setValue('')
      setOpen(false)
      setResult('')
    }}>
      <TimePicker id={title + '-event'} surface={surface} label="Inizio serata" name="orario" required clearable
        description="Digita 2037 o apri l’orologio. La spunta conferma l’orario."
        value={value} onValueChange={next => { setValue(next); setResult('') }}
        open={open} onOpenChange={next => { setOpen(next); if (next) setResult('') }} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output className="sr-only" aria-label="Valore del modulo">{result}</output>
    </form>
    <TimePicker surface={surface} label="Orario archiviato" defaultValue="20:37" disabled />
    <TimePicker surface={surface} size="compact" label="Turno notturno" fullWidth={false}
      defaultValue="23:45" minTime="22:15" maxTime="02:30" allowOvernight
      minuteStep={15} isTimeDisabled={time => time === '00:15'} showNow={false}
      description="Dalle 22:15 alle 02:30, ogni quarto d’ora. Le 00:15 sono escluse." />
    <TimePicker surface={surface} size="default" label="Orario da rivedere" value={review} onValueChange={setReview}
      invalid={review === '19:30'} errorMessage="Scegli un orario diverso dalle 19:30." clearable />
    <TimePicker surface={surface} size="large" label="Aperitivo" placeholder="Scegli l’orario"
      minTime="17:30" maxTime="20:00" minuteStep={5} clearable
      description="Dalle 17:30 alle 20:00, ogni cinque minuti. Adesso è disponibile solo se rispetta questi limiti." />
  </section>
}

export function TimePickerSample(props: ExampleProps) {
  return <>
    <TimePicker {...props} label="Apertura" defaultValue="20:37" />
    <TimePicker {...props} label="Chiusura" placeholder="Scegli l’orario" />
  </>
}

export function TimePickerPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Time Picker</h1>
    <p className="lead">Navigatore Assistito · Scrivi l’orario oppure scegli l’ora, il gruppo di dieci minuti e il minuto esatto.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={TimePickerSample} />
    <h2>Prova le tre griglie</h2>
    <p>Apri l’orologio con il pulsante o con ↓. Scegli 20, poi 30–39 e infine 37. Le prime due scelte restano provvisorie. Puoi tornare a Ore o Gruppi prima di confermare il minuto.</p>
    <p>Le frecce spostano il focus, Home e Fine raggiungono i bordi della riga. Pagina su e Pagina giù portano al primo e all’ultimo valore disponibili. Invio o Spazio scelgono la cella. Con Tab passi ai comandi e con Esc recuperi l’ultimo orario confermato.</p>
    <h2>Stati interattivi</h2>
    <dl className="input-reference">
      <dt>Default, Hover, Active e Focus</dt>
      <dd>Confronta campo e celle a riposo, al passaggio, durante la pressione e con il focus da tastiera.</dd>
      <dt>Typing, Filled e Invalid</dt>
      <dd>Incolla 23:59 e premi Invio. Sostituisci i minuti con 60 e lascia il campo. Prova a verificare il modulo, poi premi Esc nel campo.</dd>
      <dt>Open e Selected</dt>
      <dd>Riapri un orario confermato. Il bordo indica la scelta in ogni griglia. Passaci sopra e tieni premuto. Il focus può spostarsi senza cambiare la scelta.</dd>
      <dt>Disabled</dt>
      <dd>Confronta Orario archiviato con Inizio serata. In Turno notturno scegli 00. Il gruppo 10–19 è bloccato perché manca l’unico quarto d’ora del gruppo. Prova 00:45.</dd>
    </dl>
    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Valore</dt>
      <dd>value controlla l’orario. defaultValue inizializza il campo autonomo. onValueChange riceve HH:mm o una stringa vuota. clearable aggiunge Cancella.</dd>
      <dt>Limiti</dt>
      <dd>minTime e maxTime includono gli estremi. Con allowOvernight la fine può cadere dopo mezzanotte. minuteStep conta i minuti da 00 in ogni ora. isTimeDisabled esclude singoli orari.</dd>
      <dt>Menu</dt>
      <dd>open e onOpenChange controllano l’apertura. showNow mostra Adesso, che propone l’ora locale senza arrotondare i minuti.</dd>
      <dt>Presentazione</dt>
      <dd>label identifica il campo, placeholder suggerisce il formato e description spiega la prova. size offre compact, default, touch e large. fullWidth occupa lo spazio disponibile. surface sceglie il fondo.</dd>
      <dt>Modulo</dt>
      <dd>id collega il campo all’etichetta e name identifica l’orario confermato. required rende obbligatoria la scelta. disabled esclude il campo. invalid blocca l’invio ed errorMessage spiega come correggere il valore. La prova rimane sul dispositivo.</dd>
    </dl>
  </article>
}
