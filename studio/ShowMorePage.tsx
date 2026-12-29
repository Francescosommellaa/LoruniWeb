import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './show-more/Base'
import base from './show-more/Base.tsx?raw'
import { Esempio as Aperto } from './show-more/Aperto'
import aperto from './show-more/Aperto.tsx?raw'
import { Esempio as SenzaBordo } from './show-more/SenzaBordo'
import senzaBordo from './show-more/SenzaBordo.tsx?raw'
import './show-more-page.css'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="show-more-demo"><Example /></Cursor>,
    code: source.replace('../../src/components/', './components/').trim(),
  }
}

export const showMoreGuide: ComponentGuide = {
  description: 'Lascia in vista l’inizio di un testo o di un elenco e mostra il resto su richiesta.',
  examples: [
    { id: 'base', title: 'Di base', ...sample(Base, base) },
    {
      id: 'aperto', title: 'Già aperto',
      description: 'Premi «Mostra meno» per richiudere il testo.',
      ...sample(Aperto, aperto),
    },
    {
      id: 'senza-bordo', title: 'Senza bordo',
      description: 'Puoi indicare quanti elementi restano da leggere.',
      ...sample(SenzaBordo, senzaBordo),
    },
  ],
  practices: [
    { label: 'Contenuto', text: <>Lascia fuori da <code>ShowMore</code> le informazioni essenziali. Inserisci al suo interno solo la parte da svelare. Se il contenuto è già completo, ometti il comando.</> },
    { label: 'Scelta', text: <>Usa <code>Collapse</code> per sezioni con titoli distinti. Riserva «Mostra altro» alla continuazione di ciò che si sta leggendo.</> },
    { label: 'Etichetta', text: <>Con <code>moreLabel</code> puoi precisare cosa apparirà. Mantieni il testo breve anche sugli schermi piccoli.</> },
    { label: 'Tastiera', text: 'Invio e Spazio alternano i due stati. All’apertura il focus passa al nuovo contenuto. Con Tab prosegui fino a «Mostra meno».' },
  ],
}
