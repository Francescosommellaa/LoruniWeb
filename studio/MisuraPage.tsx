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
  description: 'Usa Misura per mostrare in un cerchio una percentuale rispetto a un totale fisso.',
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
      description: 'Il colore cambia ogni dieci punti, dai toni Vermilion ai toni Earth.',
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
    { label: 'Accessibilità', text: <>Collega il nome visibile con <code>aria-labelledby</code>. Durante il calcolo usa <code>indeterminate</code> e spiega cosa stai aspettando. Riserva lo zero a una quantità nulla.</> },
  ],
}
