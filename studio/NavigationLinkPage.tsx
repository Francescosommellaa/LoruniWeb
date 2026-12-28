import { ArrowLeft, ArrowRight, House } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { ComponentsLink } from './ComponentsLink'
import './navigation-link-page.css'

const destinations = [
  ['Button', '#componenti/button'],
  ['Link', '#componenti/link'],
  ['NavigationLink', '#componenti/navigation-link'],
]
const sizes = ['small', 'medium', 'large'] as const

export function NavigationLinkPage() {
  return (
    <article className="components component-guide navigation-guide">
      <ComponentsLink />
      <h1 id="titolo">NavigationLink</h1>
      <p className="lead">Indica dove ti trovi e ti porta a un’altra pagina. Apri una voce e torna con Indietro per ritrovare la posizione corrente.</p>
      <div className="navigation-preview">
        {['Verticale', 'Orizzontale'].map(layout => (
          <section key={layout}>
            <h2>Menu {layout.toLowerCase()}</h2>
            <nav aria-label={'Componenti · ' + layout}>
              {destinations.map(([title, href]) => (
                <NavigationLink key={href} href={href}>{title}</NavigationLink>
              ))}
            </nav>
          </section>
        ))}
      </div>
      <h2>Stati</h2>
      <p>Confronta Link con la pagina aperta, NavigationLink. Il tratto sotto il nome resta visibile anche durante la pressione. Usa Tab per spostare il focus e Invio per aprire la destinazione.</p>
      <div className="navigation-states">
        {['Default', 'Hover', 'Active', 'Focus'].map(state => (
          <div key={state}>
            <span>{state}</span>
            {destinations.slice(1).map(([title, href]) => (
              <NavigationLink key={href} href={href} surface="ghost" data-sample={state.toLowerCase()}>{title}</NavigationLink>
            ))}
          </div>
        ))}
      </div>
      <h2>Superfici</h2>
      <p>Usa Primary per la destinazione principale, Secondary per una seconda possibilità e Ghost per risalire di livello.</p>
      <div className="navigation-surfaces">
        <div><NavigationLink href="#fondamenti/colori" surface="primary" icon={ArrowRight}>Colori</NavigationLink><span>Primary</span></div>
        <div><NavigationLink href="#fondamenti/ombre" surface="secondary">Ombre</NavigationLink><span>Secondary</span></div>
        <div><NavigationLink href="#fondamenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Torna a Fondamenti</NavigationLink><span>Ghost</span></div>
      </div>
      <h2>Dimensioni</h2>
      <div className="navigation-sizes">
        {sizes.map(size => (
          <div key={size}>
            <NavigationLink href="#fondamenti/dimensioni" surface="secondary" size={size} icon={ArrowRight}>Dimensioni</NavigationLink>
            <span>{size}</span>
          </div>
        ))}
      </div>
      <h2>Spazio disponibile</h2>
      <p>Su touch l’area attiva raggiunge almeno 48 px. Un’etichetta lunga può andare a capo. Per la sola icona scegli un simbolo riconoscibile e assegna un nome alla destinazione.</p>
      <div className="navigation-width">
        <NavigationLink href="#panoramica" surface="ghost" icon={House} aria-label="Panoramica" />
        <div><NavigationLink href="#fondamenti/raggi" surface="secondary" fullWidth icon={ArrowRight}>Raggi e bordi delle superfici nei Fondamenti</NavigationLink></div>
      </div>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. L’ancora conserva il menu contestuale e l’apertura in una nuova scheda.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione. Omettilo per mostrare solo l’icona.</dd></div>
        <div><dt>aria-current</dt><dd>Vale page per l’indirizzo aperto. Se il menu raggruppa più pagine, passa page alla sola voce corrente in base al percorso. Le visite non cambiano l’aspetto.</dd></div>
        <div><dt>icon</dt><dd>Icona facoltativa. Il nome accessibile viene dal testo o dall’etichetta.</dd></div>
        <div><dt>iconPosition</dt><dd>start prima del testo, end dopo il testo. La posizione predefinita è end.</dd></div>
        <div><dt>surface</dt><dd>primary, secondary o ghost. Ometti la superficie per le voci semplici del menu.</dd></div>
        <div><dt>size</dt><dd>small, medium o large. Ghost parte da medium, Primary e Secondary da large. La voce semplice eredita il carattere del menu.</dd></div>
        <div><dt>fullWidth</dt><dd>Estende la voce a tutta la larghezza disponibile. Il contenitore decide come disporre le voci.</dd></div>
        <div><dt>aria-label</dt><dd>Obbligatorio per la sola icona se aria-labelledby non rimanda già a un testo che identifica la destinazione.</dd></div>
      </dl>
      <h2>Quando usarlo</h2>
      <ul>
        <li>Usa Link per collegare un contenuto, per esempio un’informativa nel testo.</li>
        <li>Usa NavigationLink per una destinazione precisa come «Torna a Fondamenti», anche quando ha l’aspetto di un pulsante.</li>
        <li>Usa Button per un’azione come aprire il menu o «Torna indietro» nella cronologia.</li>
        <li>Non annidare mai elementi interattivi, neppure nelle icone.</li>
      </ul>
    </article>
  )
}
