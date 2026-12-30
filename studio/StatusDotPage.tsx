import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './status-dot/Base'
import base from './status-dot/Base.tsx?raw'
import { Esempio as Etichetta } from './status-dot/Etichetta'
import etichetta from './status-dot/Etichetta.tsx?raw'
import { Esempio as Passaggi } from './status-dot/Passaggi'
import passaggi from './status-dot/Passaggi.tsx?raw'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates><div className="example-row"><Example /></div></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const statusDotGuide: ComponentGuide = {
  description: 'Indica a che punto è un’operazione, come l’aggiornamento della carta.',
  examples: [
    {
      id: 'base', title: 'Solo punto',
      description: 'I sei stati seguono lo stesso ordine dell’esempio con etichetta.',
      ...sample(Base, base),
    },
    {
      id: 'etichetta', title: 'Con etichetta',
      description: 'Usa il nome dello stato quando il colore da solo può lasciare dubbi.',
      ...sample(Etichetta, etichetta),
    },
    {
      id: 'passaggi', title: 'Cambio di stato',
      description: 'Fai avanzare l’aggiornamento della carta. Dopo «Pronto» puoi ricominciare.',
      ...sample(Passaggi, passaggi),
    },
  ],
  practices: [
    { label: 'Scelta', text: <>Usa <code>state</code> per una fase o un esito. Se conosci la percentuale di avanzamento, usa Misura. Quando serve un simbolo riconoscibile, come la faccina di un giudizio, scegli Icon Circle.</> },
    { label: 'Testo', text: <>Con <code>label</code> lo stato è leggibile anche senza distinguere i colori. Se un testo vicino lo nomina già, usa <code>decorative</code> sul punto per evitare una doppia lettura.</> },
    { label: 'Aggiornamenti', text: <>Cambia stato solo quando cambia l’operazione. Per annunciare il nuovo valore, mantieni il punto con etichetta in un <code>output</code>.</> },
    { label: 'Movimento', text: 'L’alone pulsa in tutti e sei gli stati. Il punto resta fermo e leggibile anche con movimento ridotto o colori forzati.' },
  ],
}
