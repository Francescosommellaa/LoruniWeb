import { ArrowLeft } from 'lucide-react'
import { Brace } from '../src/components/Brace'
import { Brand } from '../src/components/Brand'
import { Link } from '../src/components/Link'
import { markVariants, variants } from './marks'
import './brace-page.css'

const samples = [
  { surface: 'light', title: 'Fondo chiaro', tone: 'ink' },
  { surface: 'dark', title: 'Fondo scuro', tone: 'paper' },
] as const

export function BracePage() {
  return (
    <article className="components brace-page">
      <Link className="button-back" href="#componenti" icon={ArrowLeft} iconPosition="start">Componenti</Link>
      <h1 id="titolo">Brace</h1>
      <p className="lead">Scorri le varianti del marchio. Il tratto Vermilion più tenue indica quanto hai già percorso.</p>
      <div className="brace-study">
        {samples.map(({ surface, title, tone }) => (
          <section key={surface}>
            <h2>{title}</h2>
            <div className="brace-frame" data-surface={surface}>
              <Brace surface={surface} label={'Varianti del marchio · ' + title}>
                <ul>
                  {markVariants.map(variant => (
                    <li key={variant}>
                      <Brand tone={tone} variant={variant} />
                      <span>{variants[variant]}</span>
                    </li>
                  ))}
                </ul>
              </Brace>
            </div>
          </section>
        ))}
      </div>
      <h2>Selezione del testo</h2>
      <p>Seleziona una didascalia e scorri la galleria. Il velo di Nebbia si ferma al bordo e ricompare quando riporti il testo in vista.</p>
      <h2>Una presa più ampia</h2>
      <p>Passa sulla barra e trascina l’indicatore. Il segno si allarga senza spostare le immagini. Con il movimento ridotto lo spessore cambia subito.</p>
      <h2>Scorrimento nativo</h2>
      <p>Usa Tab per scegliere una galleria, poi le frecce o Pagina su e Pagina giù per scorrerla. Su touch scorri con un dito. Il dispositivo può nascondere la barra a riposo o mostrarla nei colori di sistema.</p>
    </article>
  )
}
