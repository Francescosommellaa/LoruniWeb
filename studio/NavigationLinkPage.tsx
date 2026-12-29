import { ArrowDown, ArrowLeft, ArrowRight, House } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { DisabledComparison } from './DisabledComparison'
import { ControlChoice } from './ControlChoice'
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
                <NavigationLink className="index-entry" matchLocation key={href} href={href}>{title}</NavigationLink>
              ))}
            </nav>
          </section>
        ))}
      </div>
      <h2>Stati</h2>
      <p>Confronta Link con la pagina aperta, NavigationLink. Il tratto sotto il nome resta visibile anche durante la pressione. Usa Tab per spostare il focus e Invio per aprire la destinazione.</p>
      <div className="navigation-states">
        {([['Default', 'default'], ['Hover', 'hover'], ['Active', 'active'], ['Focus', 'focus']] as const).map(([state, sample]) => (
          <div key={state}>
            <span>{state}</span>
            {destinations.slice(1).map(([title, href]) => (
              <NavigationLink matchLocation key={href} href={href} surface="ghost" data-sample={sample}>{title}</NavigationLink>
            ))}
          </div>
        ))}
      </div>
      <h2>Superfici</h2>
      <p>Usa Primary per la destinazione principale, Secondary per una seconda possibilità e Ghost per risalire di livello.</p>
      <div className="navigation-surfaces">
        <div><NavigationLink href="#fondamenti/colori" surface="primary" icon={ArrowRight}>Colori</NavigationLink><span>Primary</span></div>
        <div><NavigationLink href="#fondamenti/materiali" surface="secondary">Materiali</NavigationLink><span>Secondary</span></div>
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
      <DisabledComparison>
        {({ disabled }) => <>
          <NavigationLink disabled={disabled} href="#componenti/button">Button</NavigationLink>
          <NavigationLink disabled={disabled} href="#fondamenti/materiali" size="small">Materiali</NavigationLink>
          <NavigationLink disabled={disabled} href="#fondamenti/colori" surface="primary" icon={ArrowRight}>Colori</NavigationLink>
          <NavigationLink disabled={disabled} href="#fondamenti/dimensioni" surface="secondary" size="small">Dimensioni</NavigationLink>
          <NavigationLink disabled={disabled} href="#fondamenti" surface="ghost" icon={ArrowLeft} iconPosition="start">Fondamenti</NavigationLink>
          <NavigationLink disabled={disabled} href="#panoramica" icon={House} aria-label="Pagina iniziale" />
          <NavigationLink disabled={disabled} href="#fondamenti/raggi" surface="secondary" fullWidth icon={ArrowRight}>Raggi e bordi delle superfici</NavigationLink>
          <NavigationLink disabled={disabled} href="#fondamenti/tipografia"><span aria-hidden="true">Aa</span>Tipografia</NavigationLink>
          <NavigationLink disabled={disabled} href="https://loruni.it/#bar" scia="plain" icon={ArrowDown} iconPosition="start">Scorri</NavigationLink>
          <NavigationLink disabled={disabled} href="https://loruni.it/#cocktail" scia="underlined" icon={ArrowDown}>Scegli il tuo gusto</NavigationLink>
        </>}
      </DisabledComparison>
      <p>In Disabled la voce resta nella stessa posizione. Il menu omette Current e le icone, l’onda e il tratto di Scia restano fermi.</p>
      <h2>Proprietà</h2>
      <dl>
        <div><dt>href</dt><dd>Indirizzo obbligatorio. Quando disponibile, l’ancora conserva il menu contestuale e l’apertura in una nuova scheda.</dd></div>
        <div><dt>disabled</dt><dd>Mantieni un indirizzo valido nelle proprietà. Finché il link è disabilitato, il browser lo espone senza destinazione e Tab lo salta.</dd></div>
        <div><dt>children</dt><dd>Testo che identifica la destinazione. Omettilo per mostrare solo l’icona.</dd></div>
        <div><dt>aria-current</dt><dd>Nel menu passa page alla voce risolta dal percorso. Per confrontare direttamente l’indirizzo, frammento incluso, usa matchLocation. Le visite non cambiano l’aspetto.</dd></div>
        <div><dt>icon</dt><dd>Icona facoltativa. Il nome accessibile viene dal testo o dall’etichetta.</dd></div>
        <div><dt>iconPosition</dt><dd>start prima del testo, end dopo il testo. La posizione predefinita è end.</dd></div>
        <div><dt>surface</dt><dd>primary, secondary o ghost. Ometti la superficie per le voci semplici del menu.</dd></div>
        <div><dt>size</dt><dd>small, medium o large. Ghost parte da medium, Primary e Secondary da large. La voce semplice eredita il carattere del menu.</dd></div>
        <div><dt>fullWidth</dt><dd>Estende la voce a tutta la larghezza disponibile. Il contenitore decide come disporre le voci.</dd></div>
        <div><dt>aria-label</dt><dd>Obbligatorio per la sola icona se aria-labelledby non rimanda già a un testo che identifica la destinazione.</dd></div>
      </dl>
      <ControlChoice />
    </article>
  )
}
