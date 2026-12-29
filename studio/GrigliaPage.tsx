import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Guide } from './griglia/Guide'
import GuideCode from './griglia/Guide.tsx?raw'
import { Esempio as Base } from './griglia/Base'
import BaseCode from './griglia/Base.tsx?raw'
import { Esempio as Solid } from './griglia/Solid'
import SolidCode from './griglia/Solid.tsx?raw'
import { Esempio as Responsive } from './griglia/Responsive'
import ResponsiveCode from './griglia/Responsive.tsx?raw'
import { Esempio as ResponsiveSolid } from './griglia/ResponsiveSolid'
import ResponsiveSolidCode from './griglia/ResponsiveSolid.tsx?raw'
import { Esempio as Columns } from './griglia/Columns'
import ColumnsCode from './griglia/Columns.tsx?raw'
import { Esempio as Rows } from './griglia/Rows'
import RowsCode from './griglia/Rows.tsx?raw'
import { Esempio as Overlap } from './griglia/Overlap'
import OverlapCode from './griglia/Overlap.tsx?raw'
import { Esempio as Clip } from './griglia/Clip'
import ClipCode from './griglia/Clip.tsx?raw'
import { Esempio as Cross } from './griglia/Cross'
import CrossCode from './griglia/Cross.tsx?raw'
import { Esempio as Dashed } from './griglia/Dashed'
import DashedCode from './griglia/Dashed.tsx?raw'
import { Esempio as Page } from './griglia/Page'
import PageCode from './griglia/Page.tsx?raw'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled style={{ padding: 'var(--gap)' }}>
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replace('../../src/components/', './components/').trim(),
  }
}

export const grigliaGuide: ComponentGuide = {
  description: 'Usa Griglia quando le linee che separano righe e colonne aiutano a leggere la composizione.',
  examples: [
    {
      id: 'guide', title: 'Solo guide',
      description: 'Cinque colonne e due righe a celle quadrate, anche senza contenuti.',
      ...sample(Guide, GuideCode),
    },
    {
      id: 'base', title: 'Disposizione automatica',
      description: 'Le celle occupano il primo spazio libero, da sinistra a destra.',
      ...sample(Base, BaseCode),
    },
    {
      id: 'unite', title: 'Celle unite',
      description: 'Con solid la cella copre le linee interne e lascia visibile il perimetro.',
      ...sample(Solid, SolidCode),
    },
    {
      id: 'responsive', title: 'Griglia responsive',
      description: 'Ridimensiona la finestra. Le sei celle si distribuiscono su una, due o tre colonne.',
      ...sample(Responsive, ResponsiveCode),
    },
    {
      id: 'unite-responsive', title: 'Celle unite responsive',
      description: 'Ogni coppia occupa due righe su smartphone e due colonne da tablet in su.',
      ...sample(ResponsiveSolid, ResponsiveSolidCode),
    },
    {
      id: 'colonne', title: 'Solo colonne',
      description: 'Le tre righe restano disponibili per disporre i contenuti.',
      ...sample(Columns, ColumnsCode),
    },
    {
      id: 'righe', title: 'Solo righe',
      description: 'Le dodici colonne restano disponibili anche con le guide verticali nascoste.',
      ...sample(Rows, RowsCode),
    },
    {
      id: 'sovrapposte', title: 'Celle sovrapposte',
      description: 'Passa sulle celle per seguirne i contorni. Dove si incrociano, l’ultima viene disegnata sopra le altre.',
      ...sample(Overlap, OverlapCode),
    },
    {
      id: 'ritaglio', title: 'Ritaglio selettivo',
      description: 'Le celle 1, 3 e 5 interrompono ciascuna una guida orizzontale. Gli spazi liberi restano visibili.',
      ...sample(Clip, ClipCode),
    },
    {
      id: 'croci', title: 'Croci agli angoli',
      description: 'Quattro croci segnano il perimetro senza occupare celle.',
      ...sample(Cross, CrossCode),
    },
    {
      id: 'tratteggio', title: 'Tratteggio con croci',
      description: 'Il tratto discontinuo delimita una singola area.',
      ...sample(Dashed, DashedCode),
    },
    {
      id: 'pagina', title: 'Tratteggio a pagina intera',
      description: 'PaginaGriglia prolunga le guide oltre le croci fino ai margini della pagina.',
      ...sample(Page, PageCode),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Per un elenco di schede senza guide visibili basta CSS Grid. Per dati da confrontare per riga e colonna usa una tabella.' },
    { label: 'Dimensioni', text: <>Assegna a <code>columns</code> e <code>rows</code> interi positivi. Con tre valori scegli il layout iniziale, quello da 40 rem e quello da 64 rem. Prevedi spazio per tutte le celle.</> },
    { label: 'Posizione', text: <>Conta le linee da 1. Con <code>column="1 / 3"</code> occupi le prime due colonne. Usa <code>solid</code> per tenere le guide lontane dal testo.</> },
    { label: 'Accessibilità', text: 'Mantieni nel codice lo stesso ordine della lettura. Lascia visibili i controlli e il loro focus, anche dove le celle si sovrappongono. Le guide sono decorative.' },
  ],
}
