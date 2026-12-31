import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Percorso } from './breadcrumbs/Percorso'
import percorso from './breadcrumbs/Percorso.tsx?raw'
import { Esempio as Stati } from './breadcrumbs/Stati'
import stati from './breadcrumbs/Stati.tsx?raw'
import { Esempio as Corrente } from './breadcrumbs/Corrente'
import corrente from './breadcrumbs/Corrente.tsx?raw'
import { Esempio as Compresso } from './breadcrumbs/Compresso'
import compresso from './breadcrumbs/Compresso.tsx?raw'
import { Esempio as Testo } from './breadcrumbs/Testo'
import testo from './breadcrumbs/Testo.tsx?raw'
import './breadcrumbs-page.css'

const code = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

export const breadcrumbsGuide: ComponentGuide = {
  description: 'Usa Breadcrumbs per mostrare dove si trova una pagina e tornare ai livelli precedenti.',
  examples: [
    { id: 'percorso', title: 'Percorso e dimensioni',
      description: 'Scegli Analcolici per aggiungere un livello. Prova le tre dimensioni e decidi quanti livelli tenere visibili.',
      demo: <StudioSurface.Consumer>{surface => <Percorso surface={surface} />}</StudioSurface.Consumer>,
      code: code(percorso) },
    { id: 'stati', title: 'Stati del link',
      description: 'Passa su Cocktail, tieni premuto o raggiungilo con Tab. Cambia il colore del link, mentre l’icona e il separatore restano fermi.',
      demo: <div className="example-row"><Stati /></div>,
      code: code(stati) },
    { id: 'pagina-corrente', title: 'Pagina corrente',
      description: 'L’ultima voce indica la pagina aperta. Ha lo stesso colore di un link disabilitato e Tab la salta.',
      demo: <div className="example-row"><Corrente /></div>,
      code: code(corrente) },
    { id: 'menu', title: 'Percorso compresso',
      description: 'Apri i tre punti con Invio o Spazio. Scorri i livelli con le frecce e torna al comando con Esc.',
      demo: <div className="example-row"><Compresso /></div>,
      code: code(compresso) },
    { id: 'testo', title: 'Testo lungo',
      description: 'Riduci la larghezza della finestra. I nomi si accorciano sullo schermo e restano completi per chi usa un lettore di schermo.',
      demo: <div className="example-row"><Testo /></div>,
      code: code(testo) },
  ],
  practices: [
    { label: 'Percorso', text: <>Ordina <code>items</code> dalla radice alla pagina corrente. Assegna <code>href</code> solo ai livelli precedenti.</> },
    { label: 'Etichetta', text: <>Dai un nome alla navigazione con <code>label</code>. Mantieni un nome completo per ogni livello anche quando usi <code>iconOnly</code>.</> },
    { label: 'Spazio', text: <><code>maxItems</code> indica quanti livelli mostrare oltre ai tre punti. Il valore iniziale è 3, il minimo è 2. Imposta <code>collapse</code> su <code>false</code> per mantenerli tutti visibili.</> },
  ],
}
