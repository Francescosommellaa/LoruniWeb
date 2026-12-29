import { Preview } from './switch/Preview'
import { DisabledComparison } from './DisabledComparison'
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
import { Esempio as Preferenze } from './switch/Preferenze'
import preferenze from './switch/Preferenze.tsx?raw'
import './select-page.css'
import './switch-page.css'

const snippet = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

export const switchGuide: ComponentGuide = {
  description: 'Attiva o disattiva un’impostazione con effetto immediato.',
  examples: [
    {
      id: 'base', title: 'Acceso e spento',
      description: 'Premi il testo o la capsula. Il tratto passa da orizzontale a verticale all’accensione.',
      demo: <Preview Example={Base} />,
      code: snippet(base),
    },
    {
      id: 'tema', title: 'Tema a tre posizioni',
      description: 'Scegli Sistema, Chiaro o Scuro con un clic o con le frecce. Per cambiare il tema dello Studio usa il selettore in alto.',
      demo: <Preview Example={Tema} layout="theme" />,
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
      description: 'Confronta le due posizioni. Con Tab raggiungi solo i comandi disponibili.',
      demo: <DisabledComparison heading={false}>{props => <Disabilitato {...props} />}</DisabledComparison>,
      code: snippet(disabilitato),
    },
    {
      id: 'preferenze', title: 'Preferenze nel modulo',
      description: 'Cambia Avvisi e Suoni. Premi Verifica per vedere i valori del modulo o Ripristina per tornare alle scelte iniziali.',
      demo: <Preview Example={Preferenze} layout="form" />,
      code: snippet(preferenze),
    },
  ],
  practices: [
    { label: 'Scelta immediata', text: <>Usa <code>Switch</code> per una singola impostazione. Per selezionare più voci da confermare insieme usa Checkbox. Per il tema usa <code>ThemeSwitch</code> con tre opzioni esclusive.</> },
    { label: 'Testo', text: <>Dai alla preferenza un nome stabile con <code>label</code>. Usa <code>description</code> per chiarire l’effetto o spiegare perché il comando è bloccato.</> },
    { label: 'Dimensioni', text: <>Usa <code>size</code> per scegliere la misura. L’altezza minima della riga va da {pixels('--dimensions-control-height-compact')} per Compact a {pixels('--dimensions-control-height-large')} per Large. Su schermo tattile riserva almeno {pixels('--dimensions-control-height-touch')}.</> },
    { label: 'Stato', text: <>Con <code>defaultChecked</code> imposti il valore iniziale. Per gestirlo dall’esterno usa <code>checked</code> e <code>onCheckedChange</code>. Al ripristino del modulo reimposta anche il valore controllato.</> },
    { label: 'Modulo', text: <>Solo gli Switch accesi e disponibili trasmettono <code>name</code> e <code>value</code>. Con <code>disabled</code> mantieni visibile la scelta e blocchi l’interazione.</> },
    { label: 'Attesa', text: <>Se la scelta avvia un caricamento, affianca lo Shaker Parisienne al messaggio. Lascia libero il cursore per invertire la scelta.</> },
    { label: 'Tastiera', text: 'Raggiungi il comando con Tab. Usa Spazio per accendere o spegnere e le frecce per cambiare tema. Con movimento ridotto il cursore arriva subito a destinazione.' },
  ],
}
