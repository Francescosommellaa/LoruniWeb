import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from '../src/components/Link'
import './link-page.css'

const states = [
  ['Default', 'Spaziature', 'spaziature'],
  ['Hover', 'Dimensioni', 'dimensioni'],
  ['Active', 'Ombre', 'ombre'],
  ['Focus', 'Raggi e bordi', 'raggi'],
  ['Visited', 'Gradienti', 'gradienti'],
]

export function LinkPage() {
  return (
    <article className="components component-guide">
      <Link className="button-back" href="#componenti" icon={ArrowLeft} iconPosition="start">Componenti</Link>
      <h1 id="titolo">Link</h1>
      <p className="lead">Un link porta a una destinazione. Prova a raggiungerla con Tab e Invio, poi torna indietro.</p>
      <section className="link-preview" aria-label="Anteprima">
        <div>
          <span>In questa scheda</span>
          <Link href="#fondamenti/colori" icon={ArrowRight}>Colori del marchio</Link>
        </div>
        <div>
          <span>In una nuova scheda</span>
          <Link href="#fondamenti/movimento" target="_blank" rel="noopener" icon={ArrowUpRight}
            aria-label="Movimento (nuova scheda)">Movimento</Link>
        </div>
      </section>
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
      <p>Ogni esempio apre una pagina. Visited mostra in anticipo il segno di visita. Nei testi delle informative lo stesso stato usa una sottolineatura puntinata.</p>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. Può indicare una pagina, una sezione o un recapito.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione anche fuori dal paragrafo.</dd></div>
        <div><dt>target, rel</dt><dd>Per una nuova scheda usa _blank con noopener e avvisa chi legge.</dd></div>
        <div><dt>icon</dt><dd>Con iconPosition scegli start, end oppure only. Per la sola icona specifica la destinazione in aria-label.</dd></div>
        <div><dt>underlined</dt><dd>Mantiene la linea a riposo. Scia percorre lo stesso tratto.</dd></div>
        <div><dt>surface</dt><dd>Riservata alle superfici Primary e Secondary già usate nella home. L’onda resta visibile e il segno di visita è escluso.</dd></div>
      </dl>
      <h2>Quando usarlo</h2>
      <ul>
        <li>Link genera un’ancora HTML. Lascia al browser la copia dell’indirizzo e l’apertura in un’altra scheda dal menu contestuale.</li>
        <li>Per aprire un menu, cambiare una foto o confermare una scelta usa Button.</li>
        <li>Tieni separati i controlli interattivi. Evita pulsanti dentro link, link dentro pulsanti e collegamenti annidati.</li>
      </ul>
      <Link className="next" href="#componenti/button" icon={ArrowRight}>Button</Link>
    </article>
  )
}
