import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Galleria } from './brace/Galleria'
import galleria from './brace/Galleria.tsx?raw'
import marks from './marks.ts?raw'
import './brace-page.css'

const code = (source: string) => source.replaceAll('../../src/components/', './components/')
  .replace("import { markVariants, variants } from '../marks'", '\n' + marks.trim()).trim()

export const braceGuide: ComponentGuide = {
  description: 'Usa Brace per scorrere una parte della pagina e mostrare quanto contenuto resta da leggere.',
  examples: [
    { id: 'scorrimento', title: 'Scorrimento verticale',
      description: 'Scorri le varianti del marchio. Il tratto Vermilion più tenue indica la parte già percorsa. Passa sulla barra per allargare la presa.',
      demo: <div className="brace-study">
        <StudioSurface.Consumer>{surface => <Galleria surface={surface} />}</StudioSurface.Consumer>
      </div>,
      code: code(galleria) },
  ],
  practices: [
    { label: 'Dimensioni', text: 'Limita l’altezza della regione per lasciare visibile il resto della pagina. Su alcuni dispositivi la barra compare soltanto durante lo scorrimento.' },
    { label: 'Etichetta', text: <>Descrivi il contenuto della regione con <code>label</code>. Scegli <code>surface</code> in base al fondo su cui compare la barra.</> },
    { label: 'Selezione del testo', text: 'Seleziona una didascalia e scorri la galleria. Il velo di Nebbia si ferma al bordo e ricompare quando il testo torna in vista.' },
    { label: 'Tastiera', text: 'Raggiungi la regione con Tab e scorri con le frecce o con Pagina su e Pagina giù. Su touch scorri con un dito.' },
  ],
}
