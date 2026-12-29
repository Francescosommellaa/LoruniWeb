import { Preview } from './switch/Preview'
import type { ComponentGuide } from './component-guide'
import { pixels } from './token-values'
import { Esempio as Base } from './switch/Base'
import base from './switch/Base.tsx?raw'
import { Esempio as Tema } from './switch/Tema'
import tema from './switch/Tema.tsx?raw'
import { Esempio as Dimensioni } from './switch/Dimensioni'
import dimensioni from './switch/Dimensioni.tsx?raw'
import { Esempio as Etichetta } from './switch/Etichetta'
import etichetta from './switch/Etichetta.tsx?raw'
import { Esempio as Disabilitato } from './switch/Disabilitato'
import disabilitato from './switch/Disabilitato.tsx?raw'
import './switch-page.css'

const snippet = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

export const switchGuide: ComponentGuide = {
  description: 'Attiva o disattiva un’impostazione con effetto immediato.',
  examples: [
    {
      id: 'base', title: 'Acceso e spento',
      description: 'Premi la capsula. Il tratto passa da orizzontale a verticale all’accensione.',
      demo: <Preview Example={Base} state="available" />,
      code: snippet(base),
    },
    {
      id: 'tema', title: 'Tre scelte',
      description: 'Scegli una delle tre opzioni con un clic o con le frecce. In questo esempio puoi provare i temi senza cambiare lo Studio.',
      demo: <Preview Example={Tema} />,
      code: snippet(tema),
    },
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'La prima colonna parte spenta, la seconda accesa. Inverti la direzione durante lo scatto.',
      demo: <Preview Example={Dimensioni} />,
      code: snippet(dimensioni),
    },
    {
      id: 'etichetta', title: 'Etichetta e descrizione',
      description: 'Qui il testo precede la capsula. Accendi l’anteprima, poi spegnila per interrompere il caricamento simulato.',
      demo: <Preview Example={Etichetta} />,
      code: snippet(etichetta),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      demo: <Preview Example={Disabilitato} state="disabled" />,
      code: snippet(disabilitato),
    },
  ],
  practices: [
    { label: 'Scelta immediata', text: <>Usa <code>Switch</code> per una singola impostazione. Per selezionare più voci da confermare insieme usa Checkbox. Con <code>options</code> proponi tre scelte esclusive.</> },
    { label: 'Testo', text: <>Assegna un nome accessibile con <code>aria-label</code>. Per mostrare il testo accanto allo Switch usa <code>label</code>. Usa <code>description</code> per chiarire l’effetto o spiegare perché il comando è bloccato.</> },
    { label: 'Dimensioni', text: <>Usa <code>size</code> per scegliere la misura. L’altezza minima della riga va da {pixels('--dimensions-control-height-compact')} a {pixels('--dimensions-control-height-large')}. Su schermo tattile riserva almeno {pixels('--dimensions-control-height-touch')}.</> },
    { label: 'Stato', text: <>Con <code>defaultChecked</code> imposti il valore iniziale. Per gestirlo dall’esterno usa <code>checked</code> e <code>onCheckedChange</code>. Usa <code>disabled</code> sullo Switch o sulle singole opzioni.</> },
    { label: 'Attesa', text: <>Se la scelta avvia un caricamento, affianca lo Shaker Parisienne al messaggio. Lascia libero il cursore per invertire la scelta.</> },
    { label: 'Tastiera', text: 'Raggiungi il comando con Tab. Usa Spazio per accendere o spegnere e le frecce per cambiare tema. Con movimento ridotto il cursore arriva subito a destinazione.' },
  ],
}
