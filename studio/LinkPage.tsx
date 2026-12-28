import { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../src/components/Link'
import { DisabledComparison } from './DisabledComparison'
import { ControlChoice } from './ControlChoice'
import { ComponentsLink } from './ComponentsLink'
import './link-page.css'

const states = [
  ['Default', 'Spaziature', 'spaziature'],
  ['Hover', 'Dimensioni', 'dimensioni'],
  ['Active', 'Ombre', 'ombre'],
  ['Focus', 'Raggi e bordi', 'raggi'],
  ['Visited', 'Gradienti', 'gradienti'],
]

export function LinkPage() {
  const [unavailable, setUnavailable] = useState(false)
  const [start, setStart] = useState(false)
  const [underlined, setUnderlined] = useState(false)
  const position = start ? 'start' : 'end'
  return (
    <article className="components component-guide">
      <ComponentsLink />
      <h1 id="titolo">Link</h1>
      <p className="lead">Un link porta a un contenuto. Prova i tre esempi con Tab e Invio, poi torna indietro.</p>
      <section className="link-preview" aria-label="Anteprima">
        <div>
          <span>Con icona</span>
          <Link disabled={unavailable} href="#fondamenti/colori" icon={ArrowRight} iconPosition={position}
            underlined={underlined}>Colori del marchio</Link>
        </div>
        <div>
          <span>Senza icona</span>
          <Link disabled={unavailable} href="#fondamenti/dimensioni" underlined>Dimensioni</Link>
        </div>
        <div>
          <span>In una nuova scheda</span>
          <Link disabled={unavailable} href="#fondamenti/movimento" target="_blank" icon={ArrowUpRight}
            iconPosition={position} underlined={underlined}>Movimento</Link>
        </div>
      </section>
      <div className="link-options" role="group" aria-label="Opzioni dell’anteprima">
        <label><input type="checkbox" checked={start} onChange={event => setStart(event.target.checked)} />Icona a sinistra</label>
        <label><input type="checkbox" checked={underlined} onChange={event => setUnderlined(event.target.checked)} />Sottolineatura a riposo</label>
        <label><input type="checkbox" checked={unavailable} onChange={event => setUnavailable(event.target.checked)} />Disabilita i tre link</label>
      </div>
      <h2>Nel testo</h2>
      <p className="link-copy">Per scegliere il carattere e l’interlinea, consulta la <Link inline href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>. Il link segue le righe del paragrafo e resta sottolineato.</p>
      <h2>Stati</h2>
      <p>Al passaggio Scia disegna la linea. Tieni premuto per vederla più spessa. Con la tastiera Impulso Soft lascia un contorno nitido.</p>
      <div className="link-states">
        {states.map(([state, title, slug]) => (
          <div key={state}>
            <span>{state}</span>
            <Link href={'#fondamenti/' + slug} data-sample={state.toLowerCase()} icon={ArrowRight}>{title}</Link>
          </div>
        ))}
      </div>
      <p>Visited è un esempio di colore. Nei link reali decide la cronologia del browser. La freccia e la sottolineatura restano le stesse.</p>
      <DisabledComparison>
        {({ disabled }) => <>
          <Link disabled={disabled} href="#fondamenti/colori">Colori del marchio</Link>
          <Link disabled={disabled} href="#fondamenti/dimensioni" underlined>Dimensioni</Link>
          <Link disabled={disabled} href="#fondamenti/spaziature" icon={ArrowRight} iconPosition="start">Spaziature</Link>
          <Link disabled={disabled} href="#fondamenti/gradienti" target="_blank" underlined icon={ArrowUpRight}>Gradienti</Link>
          <p>Consulta la <Link disabled={disabled} inline href="#fondamenti/tipografia">guida alla tipografia e alle dimensioni del testo</Link>.</p>
        </>}
      </DisabledComparison>
      <p>In Disabled la linea a riposo rimane visibile. Scia si ferma e la cronologia non cambia il colore del testo.</p>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. Accetta URL, frammenti, mailto: e tel:.</dd></div>
        <div><dt>disabled</dt><dd>Mantieni un indirizzo valido nelle proprietà. Finché il link è disabilitato, il browser lo espone senza destinazione e Tab lo salta.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione anche fuori dal paragrafo.</dd></div>
        <div><dt>target, rel</dt><dd>Con _blank il link annuncia la nuova scheda e aggiunge noopener. Gli altri valori di rel restano validi, tranne opener.</dd></div>
        <div><dt>icon</dt><dd>Con iconPosition scegli start o end per affiancare l’icona al testo.</dd></div>
        <div><dt>inline</dt><dd>Nel testo eredita il carattere e mantiene la linea anche su più righe.</dd></div>
        <div><dt>underlined</dt><dd>Mostra la linea a riposo sui link autonomi. Scia interessa solo il testo.</dd></div>
      </dl>
      <ControlChoice />
    </article>
  )
}
