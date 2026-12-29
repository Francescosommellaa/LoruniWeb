import { useSurface } from './theme'
import { useState } from 'react'
import { Button } from '../src/components/Button'
import { DatePicker } from '../src/components/DatePicker'
import { Cursor } from '../src/components/cursor/Cursor'
import { DisabledExample, type ExampleProps } from './DisabledExample'
import { ComponentsLink } from './ComponentsLink'
import './text-input-page.css'
import './select-page.css'

const availability = {
  defaultMonth: '2024-02', minDate: '2024-02-05', maxDate: '2024-03-15', showToday: false,
  isDateDisabled: (date: string) => date === '2024-02-14',
}

function Examples({ surface }: { surface: 'light' | 'dark' }) {
  const title = 'date-' + surface
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  const [review, setReview] = useState('2024-02-29')
  return <section className="input-examples" data-surface={surface} aria-labelledby={title}>
    <h2 id={title}>{surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}</h2>
    <form className="select-example" onInput={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      setResult(String(new FormData(event.currentTarget).get('data')))
    }} onReset={() => {
      setValue('')
      setOpen(false)
      setResult('')
    }}>
      <DatePicker id={title + '-event'} surface={surface} label="Data dell’evento" name="data" required clearable
        description="Digita 29022024 oppure apri il calendario. La spunta conferma la data."
        value={value} onValueChange={next => { setValue(next); setResult('') }}
        open={open} onOpenChange={setOpen} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output className="sr-only" aria-label="Valore del modulo">{result}</output>
    </form>
    <DatePicker surface={surface} label="Data archiviata" defaultValue="2024-02-29" disabled />
    <DatePicker {...availability} surface={surface} size="compact" label="Disponibilità" fullWidth={false}
      selectionOnly description="Solo calendario. Dal 5 febbraio al 15 marzo 2024, escluso il 14 febbraio." />
    <DatePicker surface={surface} size="default" label="Data da rivedere" value={review} onValueChange={setReview}
      invalid={review === '2024-02-29'} errorMessage="Scegli una data diversa dal 29 febbraio." clearable />
    <DatePicker surface={surface} size="large" label="Prima apertura" defaultValue="2024-03-01"
      locale="en-GB" showOutsideDays={false} clearable
      description="Calendario in inglese. Vedi solo i giorni del mese aperto." />
    <DatePicker {...availability} surface={surface} size="compact" label="Data con limiti" fullWidth={false}
      description="Digita una data con gli stessi limiti di Disponibilità." />
  </section>
}

export function DatePickerSample(props: ExampleProps) {
  return <>
    <DatePicker {...props} label="Data di apertura" defaultValue="2024-02-29" />
    <DatePicker {...props} label="Dal calendario" selectionOnly defaultValue="2024-02-29" />
  </>
}

export function DatePickerPage() {
  const surface = useSurface()
  return <article className="components input-page">
    <ComponentsLink />
    <h1 id="titolo">Date Picker</h1>
    <p className="lead">Navigatore Assistito · Scrivi una data o sceglila dal calendario. Premi il mese o l’anno per raggiungere una data lontana.</p>
    <Cursor enabled className="input-study">
      <Examples surface={surface} />
    </Cursor>
    <DisabledExample sample={DatePickerSample} />
    <h2>Prova le tre griglie</h2>
    <p>Apri il calendario con il pulsante o con ↓. Cambia mese con le frecce in alto. Premi l’anno e scegline uno, poi fai lo stesso con il mese. Solo la scelta del giorno cambia il valore.</p>
    <p>Con le frecce sposti il focus. Home e Fine raggiungono i bordi della riga. Pagina su e Pagina giù cambiano pagina. Nella vista dei giorni aggiungi Maiusc per saltare di un anno. Invio o Spazio confermano e Tab passa al comando successivo.</p>
    <h2>Stati interattivi</h2>
    <dl className="input-reference">
      <dt>Default, Hover, Active e Focus</dt>
      <dd>Confronta le superfici a riposo, al passaggio, durante la pressione e con il focus da tastiera. Ripeti su giorni, mesi e anni.</dd>
      <dt>Typing, Filled e Invalid</dt>
      <dd>Incolla 29/02/2024 e premi Invio. Sostituisci solo l’anno con 2023 e lascia il campo. Esc nel campo ripristina la data confermata.</dd>
      <dt>Open, Selected e Today</dt>
      <dd>Premi Oggi e riapri. Il bordo indica la scelta, la sottolineatura il periodo corrente. Prova il passaggio e la pressione sulla scelta.</dd>
      <dt>Outside Month e Disabled</dt>
      <dd>I giorni dei mesi vicini hanno testo attenuato. Confronta Data archiviata e i giorni, mesi e anni indisponibili in Disponibilità. La prova rimane sul dispositivo.</dd>
    </dl>
    <h2>Proprietà</h2>
    <dl className="input-reference">
      <dt>Valore</dt>
      <dd>value controlla la data. defaultValue inizializza il campo autonomo. onValueChange riceve YYYY-MM-DD o una stringa vuota. clearable aggiunge Cancella.</dd>
      <dt>Calendario</dt>
      <dd>Con selectionOnly premi il campo per scegliere dal calendario. open e onOpenChange controllano l’apertura. defaultMonth indica il mese iniziale a campo vuoto. minDate e maxDate includono gli estremi. isDateDisabled esclude singoli giorni.</dd>
      <dt>Presentazione</dt>
      <dd>label identifica il campo, placeholder suggerisce il formato e description spiega i vincoli. size offre compact, default, touch e large. fullWidth usa lo spazio disponibile. surface sceglie il fondo.</dd>
      <dt>Lingua e giorni</dt>
      <dd>locale cambia i nomi del calendario. La digitazione resta GG/MM/AAAA. showToday mostra Oggi e showOutsideDays i giorni dei mesi vicini.</dd>
      <dt>Modulo</dt>
      <dd>id collega il campo all’etichetta. name identifica il valore confermato. required rende obbligatoria la scelta. disabled esclude il campo dal modulo. invalid blocca l’invio ed errorMessage indica come correggere la data.</dd>
    </dl>
  </article>
}
