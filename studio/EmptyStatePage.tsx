import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './empty-state/Base'
import base from './empty-state/Base.tsx?raw'
import { Esempio as Azione } from './empty-state/Azione'
import azione from './empty-state/Azione.tsx?raw'
import { Esempio as Risultati } from './empty-state/Risultati'
import risultati from './empty-state/Risultati.tsx?raw'
import './empty-state-page.css'

function sample(Example: typeof Risultati, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="empty-state-demo">
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/', './').trim(),
  }
}

export const emptyStateGuide: ComponentGuide = {
  description: 'Spiega perché non ci sono contenuti e indica il prossimo passo.',
  examples: [
    {
      id: 'base', title: 'Base',
      description: 'Se non serve alcuna azione, indica quali contenuti appariranno qui.',
      ...sample(Base, base),
    },
    {
      id: 'azione', title: 'Con azione',
      description: 'Aggiungi Luna ai preferiti e poi rimuovilo. Il link alla guida è dimostrativo.',
      ...sample(Azione, azione),
    },
    {
      id: 'risultati', title: 'Nessun risultato',
      description: 'Disattiva e riattiva il filtro per confrontare la lista con lo stato vuoto.',
      ...sample(Risultati, risultati),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Mostra Empty State solo quando sai che la lista è vuota. Durante il caricamento usa Skeleton. Se la richiesta fallisce, spiega come riprovare.' },
    { label: 'Messaggio', text: <>Usa <code>title</code> per dire cosa manca e <code>description</code> per indicare il passo successivo. Scegli <code>heading</code> in base ai titoli della pagina. Il valore predefinito è <code>h2</code>.</> },
    { label: 'Icona', text: <>Per evidenziare un simbolo, passa un Icon Circle grande a <code>icon</code>. Il simbolo si muove insieme al titolo. Il messaggio deve restare chiaro anche senza di esso.</> },
    { label: 'Azioni', text: <>Inserisci in <code>children</code> un solo Button principale. Se serve un approfondimento, affianca un Link. Quando un comando scompare, porta il focus sul controllo che lo sostituisce.</> },
    { label: 'Filtri', text: <>Lascia il filtro accessibile e aggiorna la stessa area con <code>aria-live="polite"</code> per annunciare sia il messaggio sia il ritorno dei risultati.</> },
  ],
}
