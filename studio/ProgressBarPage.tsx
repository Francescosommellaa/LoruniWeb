import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './progress-bar/Base'
import baseCode from './progress-bar/Base.tsx?raw'
import { Esempio as Maximum } from './progress-bar/Maximum'
import maximumCode from './progress-bar/Maximum.tsx?raw'
import { Esempio as Thresholds } from './progress-bar/Thresholds'
import thresholdsCode from './progress-bar/Thresholds.tsx?raw'
import { Esempio as Colors } from './progress-bar/Colors'
import colorsCode from './progress-bar/Colors.tsx?raw'
import { Esempio as Stages } from './progress-bar/Stages'
import stagesCode from './progress-bar/Stages.tsx?raw'
import { Esempio as Widths } from './progress-bar/Widths'
import widthsCode from './progress-bar/Widths.tsx?raw'
import { Esempio as Sizes } from './progress-bar/Sizes'
import sizesCode from './progress-bar/Sizes.tsx?raw'
import './progress-bar-page.css'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="progress-demo">
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const progressBarGuide: ComponentGuide = {
  description: 'Mostra quanto manca alla fine di un’operazione quando conosci il totale.',
  examples: [
    {
      id: 'larghezze', title: 'Larghezze',
      description: 'La barra può occupare una parte dello spazio disponibile o tutta la riga.',
      ...sample(Widths, widthsCode),
    },
    {
      id: 'spessori', title: 'Spessori',
      description: 'Scegli fra 4, 8 e 12 px. Lo spessore di base è 8 px.',
      ...sample(Sizes, sizesCode),
    },
    { id: 'base', title: 'Base', ...sample(Base, baseCode) },
    {
      id: 'massimo', title: 'Totale personalizzato',
      description: 'Indica il totale per mostrare quante foto sono già state elaborate.',
      ...sample(Maximum, maximumCode),
    },
    {
      id: 'soglie', title: 'Colore in base al valore',
      description: 'Avanza o torna indietro di 10 punti. Il colore e il testo cambiano al 70% e al 100%.',
      ...sample(Thresholds, thresholdsCode),
    },
    {
      id: 'colori', title: 'Colori',
      description: 'Il tono di base è neutro. Usa Earth per dare risalto alla barra e il blu per segnalare uno stato informativo.',
      ...sample(Colors, colorsCode),
    },
    {
      id: 'fasi', title: 'Fasi',
      description: 'Segui la preparazione del cocktail. Ogni tratto corrisponde a una fase della ricetta.',
      ...sample(Stages, stagesCode),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Usa Progress Bar per un lavoro misurabile, Shaker per una breve attesa di durata incerta e Misura per una quantità come la scorta rimasta.' },
    { label: 'Valore', text: <>Passa la percentuale a <code>value</code>. Se conti elementi, indica il totale con <code>max</code> e nomina gli elementi in <code>label</code>.</> },
    { label: 'Fasi', text: <>Usa <code>stops</code> per elencare in ordine fasi di pari peso. Quando il lavoro finisce, comunica il risultato.</> },
    { label: 'Accessibilità', text: <>Descrivi l’operazione con un nome visibile e accompagna ogni cambio di <code>tone</code> con il significato dello stato. Se il valore cambia spesso, raggruppa gli aggiornamenti.</> },
  ],
}
