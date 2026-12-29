import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Verticale } from './scroller/Verticale'
import VerticaleCode from './scroller/Verticale.tsx?raw'
import { Esempio as Orizzontale } from './scroller/Orizzontale'
import OrizzontaleCode from './scroller/Orizzontale.tsx?raw'
import { Esempio as Libero } from './scroller/Libero'
import LiberoCode from './scroller/Libero.tsx?raw'
import { Esempio as VerticalePulsanti } from './scroller/VerticalePulsanti'
import VerticalePulsantiCode from './scroller/VerticalePulsanti.tsx?raw'
import { Esempio as OrizzontalePulsanti } from './scroller/OrizzontalePulsanti'
import OrizzontalePulsantiCode from './scroller/OrizzontalePulsanti.tsx?raw'

function sample(Example: typeof Verticale, source: string) {
  return {
    demo: <Cursor enabled buttonStates style={{ padding: 'var(--gap)' }}><Example /></Cursor>,
    code: source.replace('../../src/components/', './components/').trim(),
  }
}

export const scrollerGuide: ComponentGuide = {
  description: 'Scorri una lista o una griglia quando lo spazio non basta per mostrarla per intero.',
  examples: [
    {
      id: 'verticale', title: 'Verticale',
      description: 'Scorri le note aromatiche con la rotella o porta il focus sulla lista e usa le frecce.',
      ...sample(Verticale, VerticaleCode),
    },
    {
      id: 'orizzontale', title: 'Orizzontale',
      description: 'Gira la rotella verso il basso per andare a destra e verso l’alto per tornare a sinistra. Ai bordi riprendi a scorrere la pagina.',
      ...sample(Orizzontale, OrizzontaleCode),
    },
    {
      id: 'libero', title: 'Libero',
      description: 'Esplora la scala delle spaziature in entrambe le direzioni.',
      ...sample(Libero, LiberoCode),
    },
    {
      id: 'verticale-pulsanti', title: 'Verticale con pulsanti',
      description: 'Avanza di un passaggio alla volta, anche quando il testo occupa più righe.',
      ...sample(VerticalePulsanti, VerticalePulsantiCode),
    },
    {
      id: 'orizzontale-pulsanti', title: 'Orizzontale con pulsanti',
      description: 'Usa le frecce per passare da un cocktail al successivo. Puoi anche scorrere con la rotella o con il dito.',
      ...sample(OrizzontalePulsanti, OrizzontalePulsantiCode),
    },
  ],
  practices: [
    { label: 'Direzione', text: <>Scegli un solo asse quando puoi. Riserva <code>direction="free"</code> alle griglie che devono restare leggibili in entrambe le direzioni.</> },
    { label: 'Passo', text: <>Con <code>buttons</code> inserisci ogni elemento come figlio diretto di Scroller. Se li racchiudi tutti in un contenitore, le frecce vedono un solo elemento.</> },
    { label: 'Accessibilità', text: <>Usa <code>aria-label</code> per dare un nome alla raccolta. Mantieni l’ordine di lettura e verifica con Tab che ogni controllo riceva il focus in vista.</> },
  ],
}
