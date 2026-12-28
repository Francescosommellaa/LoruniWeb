import { useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../src/components/Link'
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
          <span>Direzionale</span>
          <Link href="#fondamenti/colori" icon={ArrowRight} iconPosition={position}
            underlined={underlined}>Colori del marchio</Link>
        </div>
        <div>
          <span>Senza icona</span>
          <Link href="#fondamenti/dimensioni" underlined>Dimensioni</Link>
        </div>
        <div>
          <span>In una nuova scheda</span>
          <Link href="#fondamenti/movimento" target="_blank" icon={ArrowUpRight}
            iconPosition={position} underlined={underlined}>Movimento</Link>
        </div>
      </section>
      <div className="link-options" role="group" aria-label="Link con icona">
        <label><input type="checkbox" checked={start} onChange={event => setStart(event.target.checked)} />Icona a sinistra</label>
        <label><input type="checkbox" checked={underlined} onChange={event => setUnderlined(event.target.checked)} />Sottolineatura a riposo</label>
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
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. Accetta URL, frammenti, mailto: e tel:.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione anche fuori dal paragrafo.</dd></div>
        <div><dt>target, rel</dt><dd>Con _blank il link annuncia la nuova scheda e aggiunge noopener. Gli altri valori di rel restano validi, tranne opener.</dd></div>
        <div><dt>icon</dt><dd>Con iconPosition scegli start o end per affiancare l’icona al testo.</dd></div>
        <div><dt>inline</dt><dd>Nel testo eredita il carattere e mantiene la linea anche su più righe.</dd></div>
        <div><dt>underlined</dt><dd>Mostra la linea a riposo sui link autonomi. Scia interessa solo il testo.</dd></div>
      </dl>
      <h2>Quando usarlo</h2>
      <ul>
        <li>Link genera un’ancora HTML. Lascia al browser la copia dell’indirizzo e l’apertura in un’altra scheda dal menu contestuale.</li>
        <li>Per tornare all’indice o passare da una sezione all’altra usa NavigationLink. Per aprire un menu, cambiare una foto o confermare una scelta usa Button.</li>
        <li>Tieni separati i controlli interattivi. Evita pulsanti dentro link, link dentro pulsanti e collegamenti annidati.</li>
      </ul>
    </article>
  )
}
