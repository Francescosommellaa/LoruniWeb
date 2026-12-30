import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Default } from './misura/Default'
import baseCode from './misura/Default.tsx?raw'
import { Esempio as Label } from './misura/Label'
import valoreCode from './misura/Label.tsx?raw'
import { Esempio as Scale } from './misura/Scale'
import scalaCode from './misura/Scale.tsx?raw'
import { Esempio as Range } from './misura/Range'
import intervalliCode from './misura/Range.tsx?raw'
import { Esempio as Secondary } from './misura/Secondary'
import secondarioCode from './misura/Secondary.tsx?raw'
import { Esempio as Ratio } from './misura/Ratio'
import archiCode from './misura/Ratio.tsx?raw'
import { Esempio as Pending } from './misura/Pending'
import attesaCode from './misura/Pending.tsx?raw'
import { Esempio as Pie } from './misura/Pie'
import pieCode from './misura/Pie.tsx?raw'
import { Esempio as PieSizes } from './misura/PieSizes'
import pieSizesCode from './misura/PieSizes.tsx?raw'
import { Esempio as PieColors } from './misura/PieColors'
import pieColorsCode from './misura/PieColors.tsx?raw'
import './misura-page.css'

function sample(Example: typeof Default, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="misura-demo">
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const misuraGuide: ComponentGuide = {
  description: 'Usa Misura per mostrare una percentuale rispetto a un totale fisso. Scegli l’anello per dare risalto al valore o lo spicchio per affiancarlo al testo.',
  examples: [
    {
      id: 'base', title: 'Base',
      description: 'Sposta il cursore per confrontare la stessa percentuale a 20, 32, 64 e 128 px.',
      ...sample(Default, baseCode),
    },
    {
      id: 'valore', title: 'Valore al centro',
      description: 'Da 32 px in su puoi mostrare il numero dentro il cerchio. Lascia l’unità di misura accanto al nome.',
      ...sample(Label, valoreCode),
    },
    {
      id: 'scala', title: 'Scala di colori',
      description: 'La scala distingue tre livelli di scorta. Le etichette spiegano il significato dei colori.',
      ...sample(Scale, scalaCode),
    },
    {
      id: 'intervalli', title: 'Intervalli personalizzati',
      description: 'Ogni dieci punti aumenta la quota di Earth nella miscela con Neutral.',
      ...sample(Range, intervalliCode),
    },
    {
      id: 'secondario', title: 'Colore secondario',
      description: 'Personalizza anche la parte che resta da riempire.',
      ...sample(Secondary, secondarioCode),
    },
    {
      id: 'archi', title: 'Priorità degli archi',
      description: 'Con due parti dello stesso totale, dividi gli spazi tra gli archi in modo uniforme. Al 50% hanno la stessa lunghezza.',
      ...sample(Ratio, archiCode),
    },
    {
      id: 'spicchio', title: 'Spicchio',
      description: 'Il settore si riempie in senso orario a partire dalle ore dodici. Il bordo resta visibile anche a zero.',
      ...sample(Pie, pieCode),
    },
    {
      id: 'spicchio-dimensioni', title: 'Dimensioni dello spicchio',
      description: 'Il formato di base è 16 px. Sposta il cursore per confrontare la stessa quantità nelle quattro misure.',
      ...sample(PieSizes, pieSizesCode),
    },
    {
      id: 'spicchio-colori', title: 'Colori dello spicchio',
      description: 'Lo spicchio eredita il colore del testo. Puoi assegnargli un colore di stato e spiegarne il significato accanto alla percentuale.',
      ...sample(PieColors, pieColorsCode),
    },
    {
      id: 'attesa', title: 'Valore indeterminato',
      description: 'Mostra l’attesa finché il dato non è disponibile. Prova a visualizzare il risultato e a ripetere il calcolo.',
      ...sample(Pending, attesaCode),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Usa Misura per indicare una quantità, come la scorta rimasta. Per regolare il valore affianca uno Slider.' },
    { label: 'Valore', text: <>Passa una percentuale da 0 a 100 a <code>value</code>. Con <code>showValue</code> il centro mostra il numero intero. Per i decimali indica il dato preciso accanto al cerchio.</> },
    { label: 'Colore', text: <>La scala cambia a 33 e 66. Se le soglie hanno un significato diverso, passa a <code>color</code> una funzione del valore. Usa <code>secondaryColor</code> per il resto e descrivi lo stato anche a parole.</> },
    { label: 'Proporzioni', text: <>Usa <code>arc="primary"</code> per evidenziare una sola quantità e <code>arc="equal"</code> per confrontare due parti.</> },
    { label: 'Spicchio', text: <>Usa <code>variant="pie"</code> in una riga di testo. Imposta <code>size</code> per entrambi i lati oppure <code>width</code> e <code>height</code> per lo spazio disponibile. Lo spicchio limita il valore fra 0 e 100 e mostra zero per numeri non finiti.</> },
    { label: 'Accessibilità', text: <>Collega l’anello al nome visibile con <code>aria-labelledby</code>. Durante il calcolo usa <code>indeterminate</code> e spiega cosa stai aspettando. Se lo spicchio è da solo, indica il nome della quantità con <code>aria-label</code>. Accanto alla percentuale scritta lascialo decorativo.</> },
  ],
}
