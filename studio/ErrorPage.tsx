import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './error/Base'
import base from './error/Base.tsx?raw'
import { Esempio as Etichetta } from './error/Etichetta'
import etichetta from './error/Etichetta.tsx?raw'
import { Esempio as SenzaEtichetta } from './error/SenzaEtichetta'
import senzaEtichetta from './error/SenzaEtichetta.tsx?raw'
import { Esempio as Dimensioni } from './error/Dimensioni'
import dimensioni from './error/Dimensioni.tsx?raw'
import { Esempio as Card } from './error/Card'
import card from './error/Card.tsx?raw'
import { Esempio as CardAzione } from './error/CardAzione'
import cardAzione from './error/CardAzione.tsx?raw'
import { Esempio as Riferimento } from './error/Riferimento'
import riferimento from './error/Riferimento.tsx?raw'

function sample(Example: typeof Base, source: string, layout?: 'card') {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row">
        {layout === 'card'
          ? <div style={{ width: 'min(100%, 30rem)', marginInline: 'auto' }}><Example /></div>
          : <Example />}
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const errorGuide: ComponentGuide = {
  description: 'Spiega perché manca un contenuto e come proseguire.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'Confronta le tre taglie a parità di messaggio. La media è quella predefinita.',
      ...sample(Dimensioni, dimensioni),
    },
    {
      id: 'base', title: 'Messaggio di errore',
      description: 'Premi «Riprova» per caricare la carta. Scegli «Mostra errore» per ricominciare.',
      ...sample(Base, base),
    },
    {
      id: 'etichetta', title: 'Etichetta personalizzata',
      description: 'Nomina la sezione interessata quando il resto della pagina è disponibile.',
      ...sample(Etichetta, etichetta),
    },
    {
      id: 'senza-etichetta', title: 'Senza etichetta',
      description: 'Se la frase identifica già il problema, bastano il simbolo e il messaggio.',
      ...sample(SenzaEtichetta, senzaEtichetta),
    },
    {
      id: 'card', title: 'Card',
      description: 'Se manca solo una parte del contenuto, indica cosa resta disponibile.',
      ...sample(Card, card, 'card'),
    },
    {
      id: 'card-azione', title: 'Card con azione',
      description: 'Premi «Riprova» per vedere la ricetta di Luna. Con «Mostra errore» puoi ricominciare.',
      ...sample(CardAzione, cardAzione, 'card'),
    },
    {
      id: 'riferimento', title: 'Riferimento della richiesta',
      description: 'Apri i dettagli per leggere il codice da comunicare all’assistenza. Puoi provare «Contattaci» senza lasciare la pagina.',
      ...sample(Riferimento, riferimento),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Mantieni il messaggio vicino al contenuto mancante. Per un singolo campo usa Field. Per un avviso temporaneo usa Toast.' },
    { label: 'Messaggio', text: <>Indica cosa è successo e suggerisci un passo concreto. Personalizza <code>label</code> o usa <code>{'label={false}'}</code> se ripete il testo.</> },
    { label: 'Leggibilità', text: <>Scegli <code>size</code> in base al testo vicino. Il messaggio deve restare comprensibile anche senza il colore o il simbolo.</> },
    { label: 'Card', text: <>Usa <code>variant="card"</code> al posto del contenuto mancante. Nomina il problema in <code>title</code> e spiega come proseguire in <code>description</code>. Scegli <code>heading</code> in base alla pagina e aggiungi un Button solo se serve.</> },
    { label: 'Recupero', text: 'Offri Riprova solo se ripetere l’azione è sicuro. Attendi la scelta della persona e conserva il focus durante il caricamento.' },
    { label: 'Assistenza', text: <>Passa a <code>error</code> un messaggio pubblico e, se disponibile, un identificativo stabile. Evita dati personali e dettagli interni.</> },
    { label: 'Annuncio', text: <>Per gli aggiornamenti usa una regione <code>aria-live="polite"</code> già presente nella pagina. Riserva gli avvisi urgenti agli errori che bloccano l’interazione.</> },
  ],
}
