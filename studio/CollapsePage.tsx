import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Default } from './collapse/Default'
import defaultCode from './collapse/Default.tsx?raw'
import { Esempio as Multiple } from './collapse/Multiple'
import multipleCode from './collapse/Multiple.tsx?raw'
import { Esempio as Sizes } from './collapse/Sizes'
import sizesCode from './collapse/Sizes.tsx?raw'
import { Esempio as Controlled } from './collapse/Controlled'
import controlledCode from './collapse/Controlled.tsx?raw'
import { Esempio as Disabled } from './collapse/Disabled'
import disabledCode from './collapse/Disabled.tsx?raw'
import { Esempio as Contents } from './collapse/Contents'
import contentsCode from './collapse/Contents.tsx?raw'
import './collapse-page.css'

function sample(demo: ReactNode, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="collapse-demo">{demo}</Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const collapseGuide: ComponentGuide = {
  description: 'Usa Collapse per mostrare i dettagli di una sezione senza lasciare la pagina.',
  codeDisclosure: 'collapse',
  examples: [
    {
      id: 'default', title: 'Una sezione alla volta',
      description: 'Apri un passaggio per chiudere il precedente. Premi di nuovo il titolo per chiuderli tutti.',
      ...sample(<Default />, defaultCode),
    },
    {
      id: 'multiple', title: 'Più sezioni aperte',
      description: 'Apri gli strumenti e tieni a vista gli ingredienti.',
      ...sample(<Multiple />, multipleCode),
    },
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'Cambia le dosi per uno, due, tre o quattro bicchieri. La ricetta si aggiorna in entrambe le taglie.',
      ...sample(<Sizes />, sizesCode),
    },
    {
      id: 'stati', title: 'Controllo esterno',
      description: 'Apri tutte le zone del locale o una alla volta. Le attività completate restano spuntate anche quando richiudi le sezioni.',
      ...sample(<StudioSurface.Consumer>{surface => <Controlled surface={surface} />}</StudioSurface.Consumer>, controlledCode),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      description: 'Puoi disabilitare una singola sezione o un intero gruppo.',
      ...sample(<Disabled />, disabledCode),
    },
    {
      id: 'contenuti', title: 'Contenuti e sezioni annidate',
      description: 'Modifica la guarnizione e apri le quantità. Chiudi la scheda e riaprila per ritrovare entrambe le scelte.',
      ...sample(<StudioSurface.Consumer>{surface => <Contents surface={surface} />}</StudioSurface.Consumer>, contentsCode),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Lascia visibili le informazioni indispensabili. Raggruppa sotto ogni titolo solo i dettagli che lo riguardano.' },
    { label: 'Modalità', text: <>Usa <code>mode="default"</code> per leggere una sezione alla volta e <code>multiple</code> per confrontarne diverse. Per una sezione singola basta un <code>CollapseItem</code>.</> },
    { label: 'Dimensioni', text: <>La misura iniziale è <code>medium</code>. Scegli <code>size="small"</code> per ridurre lo spazio attorno ai contenuti.</> },
    { label: 'Sezioni', text: <>Assegna a ogni sezione un <code>value</code> univoco e un <code>title</code> breve. Usa <code>icon</code> per un simbolo decorativo. Metti campi e azioni nel pannello (<code>children</code>).</> },
    { label: 'Valore', text: <>Usa <code>defaultValue</code> per lo stato iniziale oppure <code>value</code> e <code>onValueChange</code> per gestirlo. In modalità singola usa una stringa o <code>null</code>, in quella multipla un elenco di stringhe.</> },
    { label: 'Tastiera', text: <>Tab raggiunge i titoli disponibili. Invio e Spazio aprono o chiudono. Applica <code>disabled</code> alla sezione o al gruppo e spiega il motivo fuori dal pannello.</> },
  ],
}
