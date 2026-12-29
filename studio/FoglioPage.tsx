import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dettaglio } from './foglio/Dettaglio'
import dettaglio from './foglio/Dettaglio.tsx?raw'
import { Esempio as Filtri } from './foglio/Filtri'
import filtri from './foglio/Filtri.tsx?raw'
import { Esempio as Nota } from './foglio/Nota'
import nota from './foglio/Nota.tsx?raw'

function sample(Example: typeof Filtri, source: string) {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row">
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const foglioGuide: ComponentGuide = {
  description: 'Apri un pannello dal bordo dello schermo per consultare un dettaglio o affinare una scelta senza perdere il punto della pagina.',
  examples: [
    {
      id: 'dettaglio', title: 'Dettaglio a destra',
      description: 'Apri la scheda di Luna. Su uno schermo ampio puoi continuare a scorrere la pagina mentre leggi gli ingredienti.',
      ...sample(Dettaglio, dettaglio),
    },
    {
      id: 'filtri', title: 'Filtri a sinistra',
      description: 'Seleziona Agrumato e osserva quali cocktail restano in elenco. La scelta rimane attiva quando chiudi il foglio.',
      ...sample(Filtri, filtri),
    },
    {
      id: 'nota', title: 'Nota in basso',
      description: 'Per una spiegazione breve, il foglio a filo del bordo lascia visibile la parte alta della pagina.',
      ...sample(Nota, nota),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Scegli il foglio se serve confrontare il contenuto con la pagina. Per una risposta che può restare nel testo usa Collapse. Per una conferma irreversibile usa un dialogo dedicato.' },
    { label: 'Posizione', text: <>Usa <code>side</code> per scegliere il lato più vicino al contenuto. Il pannello parte da destra con un margine. Con <code>variant="edge"</code> arriva fino al bordo.</> },
    { label: 'Chiusura', text: 'Dai al foglio un titolo che identifichi il contenuto. Un clic esterno lo lascia aperto. Chiudi con la X o con Esc per tornare al pulsante di apertura.' },
    { label: 'Schermi stretti', text: 'Sotto 48 rem il foglio diventa modale. Mantieni al suo interno le informazioni necessarie per completare la scelta.' },
  ],
}
