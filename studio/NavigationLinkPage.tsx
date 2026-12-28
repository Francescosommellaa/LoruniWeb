import { ArrowLeft } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { ComponentsLink } from './ComponentsLink'
import './navigation-link-page.css'

export function NavigationLinkPage() {
  return (
    <article className="components component-guide navigation-guide">
      <ComponentsLink />
      <h1 id="titolo">NavigationLink</h1>
      <p className="lead">Per muoversi tra le pagine e tornare all’indice. Il menu indica dove ti trovi, anche se hai già aperto tutte le sezioni.</p>
      <div className="navigation-preview">
        <section>
          <h2>Menu</h2>
          <nav aria-label="Componenti a confronto">
            <NavigationLink href="#componenti/button">Button</NavigationLink>
            <NavigationLink href="#componenti/link">Link</NavigationLink>
            <NavigationLink href="#componenti/navigation-link" aria-current="page">NavigationLink</NavigationLink>
          </nav>
        </section>
        <section>
          <h2>Ritorno</h2>
          <NavigationLink href="#fondamenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Fondamenti</NavigationLink>
        </section>
      </div>
      <h2>Prova il percorso</h2>
      <p>Apri una voce del menu, poi usa Indietro. La voce corrente resta evidenziata. Passa sul ritorno per vedere l’onda oppure premi Tab per vedere il contorno di focus.</p>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>La destinazione è un indirizzo reale. Invio, il menu contestuale e l’apertura in un’altra scheda restano disponibili.</dd></div>
        <div><dt>aria-current</dt><dd>Usa page per la pagina aperta. All’interno dello stesso menu una sola voce indica la posizione corrente.</dd></div>
        <div><dt>icon</dt><dd>La freccia iniziale indica il ritorno. Quella finale accompagna la voce verso la destinazione. Per la sola icona specifica un nome accessibile.</dd></div>
        <div><dt>surface</dt><dd>Il ritorno usa Ghost. Le destinazioni in evidenza nella home conservano Primary e Secondary.</dd></div>
      </dl>
      <h2>Quando usarlo</h2>
      <p>Le voci del menu portano a una destinazione. Il comando che apre il menu è un Button. Nei testi e nel footer usa Link per distinguere i contenuti già letti.</p>
    </article>
  )
}
