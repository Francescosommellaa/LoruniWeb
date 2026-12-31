import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dimensioni } from './banner/Dimensioni'
import dimensioni from './banner/Dimensioni.tsx?raw'
import { Esempio as Icona } from './banner/Icona'
import icona from './banner/Icona.tsx?raw'
import { Esempio as Azione } from './banner/Azione'
import azione from './banner/Azione.tsx?raw'
import { Esempio as Collegamento } from './banner/Collegamento'
import collegamento from './banner/Collegamento.tsx?raw'
import { DismissDemo } from './banner/Preview'
import chiusura from './banner/Chiusura.tsx?raw'
import { Esempio as Disabilitato } from './banner/Disabilitato'
import disabilitato from './banner/Disabilitato.tsx?raw'
import './banner-page.css'

const code = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

function sample(Example: typeof Dimensioni, source: string) {
  return {
    demo: <Cursor enabled><div className="example-row"><Example /></div></Cursor>,
    code: code(source),
  }
}

export const bannerGuide: ComponentGuide = {
  description: 'Usa Banner per dare risalto a un avviso e offrire un’azione legata al messaggio.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'Confronta le tre taglie a parità di messaggio. La media è quella predefinita.',
      ...sample(Dimensioni, dimensioni),
    },
    {
      id: 'icona', title: 'Con icona',
      description: 'L’icona richiama il contenuto del messaggio. Il testo resta comprensibile anche da solo.',
      ...sample(Icona, icona),
    },
    {
      id: 'azione', title: 'Con azione',
      description: 'Salva il cocktail nei preferiti. Premi di nuovo per rimuoverlo.',
      ...sample(Azione, azione),
    },
    {
      id: 'collegamento', title: 'Con collegamento',
      description: 'Il collegamento porta a un’altra sezione. Qui puoi provarlo senza lasciare la guida.',
      ...sample(Collegamento, collegamento),
    },
    {
      id: 'chiusura', title: 'Con chiusura',
      description: 'Chiudi l’avviso con la croce. Il pulsante sotto il banner permette di riaprirlo.',
      ...sample(DismissDemo, chiusura),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      description: 'Il blocco riguarda tutto l’avviso, compresi il pulsante e il collegamento.',
      demo: <StudioSurface.Consumer>{surface => (
        <Cursor enabled className="disabled-comparison">
          <div className="disabled-pair" data-surface={surface}>
            <div data-example="disabled"><Disabilitato /></div>
          </div>
        </Cursor>
      )}</StudioSurface.Consumer>,
      code: code(disabilitato),
    },
  ],
  practices: [
    { label: 'Messaggio', text: <>Riassumi l’avviso in <code>title</code>. Aggiungi <code>description</code> se aiuta a capire cosa fare. Lascia che il testo vada a capo.</> },
    { label: 'Azione', text: 'Usa Button per un comando, NavigationLink per una pagina interna e Link per una destinazione esterna.' },
    { label: 'Disponibilità', text: <>Usa <code>action.disabled</code> per bloccare solo l’azione. Usa <code>disabled</code> sul Banner quando l’intero avviso è indisponibile, compresa la chiusura.</> },
    { label: 'Chiusura', text: <>Con <code>dismissible</code> puoi chiudere l’avviso. Se gestisci <code>visible</code>, aggiorna lo stato in <code>onDismiss</code> e restituisci il focus a un controllo disponibile.</> },
  ],
}
