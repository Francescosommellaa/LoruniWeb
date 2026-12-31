import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dimensioni } from './icon-circle/Dimensioni'
import dimensioni from './icon-circle/Dimensioni.tsx?raw'
import { Esempio as Colori } from './icon-circle/Colori'
import colori from './icon-circle/Colori.tsx?raw'
import { Esempio as Evidenza } from './icon-circle/Evidenza'
import evidenza from './icon-circle/Evidenza.tsx?raw'
import { Esempio as Stato } from './icon-circle/Stato'
import stato from './icon-circle/Stato.tsx?raw'
import { Esempio as Giudizio } from './icon-circle/Giudizio'
import giudizio from './icon-circle/Giudizio.tsx?raw'
import './icon-circle-page.css'

function sample(Example: typeof Giudizio, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="example-row">
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const iconCircleGuide: ComponentGuide = {
  description: 'Metti in risalto un simbolo per indicare uno stato o distinguere le risposte a una domanda.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'I cerchi misurano 32, 40 e 48 px. La misura predefinita è 40 px.',
      ...sample(Dimensioni, dimensioni),
    },
    {
      id: 'colori', title: 'Colori',
      description: 'Parti dal neutro. Usa blu per le informazioni, verde per le conferme, ambra per gli avvisi e rosso per gli errori.',
      ...sample(Colori, colori),
    },
    {
      id: 'evidenza', title: 'Fondo pieno',
      description: 'A parità di espressione, il fondo pieno distingue il giudizio scelto.',
      ...sample(Evidenza, evidenza),
    },
    {
      id: 'stato', title: 'Cambio di stato',
      description: 'Cambia la disponibilità di un cocktail. Il simbolo si assesta mentre il testo si aggiorna subito.',
      ...sample(Stato, stato),
    },
    {
      id: 'giudizio', title: 'Giudizio in Feedback',
      description: 'Scegli una faccina e prova a cambiare giudizio con le frecce. La demo simula l’invio senza salvare il commento.',
      ...sample(Giudizio, giudizio),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Usa Icon Circle quando conta la forma del simbolo, come il sorriso in Feedback. Per indicare a che punto è un’operazione basta Status Dot.' },
    { label: 'Leggibilità', text: 'Scegli un simbolo riconoscibile anche in bianco e nero. Se il significato è ambiguo, affianca una parola.' },
    { label: 'Misura', text: <>Usa <code>small</code> accanto al messaggio di un Toast, <code>medium</code> per le faccine di Feedback e i file in Raccolta, <code>large</code> sopra il titolo di Error o Empty State.</> },
    { label: 'Colore', text: <>Scegli il tono con <code>variant</code> e riserva <code>solid</code> alla voce in evidenza. Le icone originali Loruni conservano i propri colori.</> },
    { label: 'Nome', text: <>Se manca un testo vicino, descrivi il significato con <code>aria-label</code>. Dentro un controllo dai il nome al controllo e lascia l’icona decorativa.</> },
    { label: 'Interazione', text: <>Affida la scelta a un radio e le azioni a Button. Usa <code>enter</code> quando compare uno stato nuovo. In Feedback il movimento segue già la selezione.</> },
  ],
}
