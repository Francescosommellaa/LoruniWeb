import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Preview } from './banner/Preview'
import anteprima from './banner/Anteprima.tsx?raw'
import { Esempio as Disabilitato } from './banner/Disabilitato'
import disabilitato from './banner/Disabilitato.tsx?raw'
import './banner-page.css'

const code = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

export const bannerGuide: ComponentGuide = {
  description: 'Usa Banner per dare risalto a un avviso e offrire un’azione legata al messaggio.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni e azioni',
      description: 'Prova le tre dimensioni e scegli tra pulsante e collegamento. Con Disabled blocchi solo l’azione e puoi ancora chiudere l’avviso.',
      demo: <Cursor enabled><Preview /></Cursor>,
      code: code(anteprima) },
    { id: 'disabled', title: 'Azioni disabilitate',
      description: 'Qui è disabilitato l’intero banner, compresi il messaggio e i comandi.',
      demo: <StudioSurface.Consumer>{surface => (
        <Cursor enabled className="disabled-comparison">
          <div className="disabled-pair" data-surface={surface}>
            <div data-example="disabled"><Disabilitato /></div>
          </div>
        </Cursor>
      )}</StudioSurface.Consumer>,
      code: code(disabilitato) },
  ],
  practices: [
    { label: 'Messaggio', text: <>Riassumi l’avviso in <code>title</code>. Aggiungi <code>description</code> se aiuta a capire cosa fare. Lascia che il testo vada a capo.</> },
    { label: 'Azione', text: 'Usa Button per un comando, NavigationLink per una pagina interna e Link per una destinazione esterna. Lascia sempre indipendente il comando di chiusura.' },
    { label: 'Disponibilità', text: <>Usa <code>action.disabled</code> per bloccare solo l’azione. Usa <code>disabled</code> sul Banner quando l’intero avviso è indisponibile, compresa la chiusura.</> },
    { label: 'Chiusura', text: <>Con <code>dismissible</code> puoi chiudere l’avviso. Se gestisci <code>visible</code>, aggiorna lo stato in <code>onDismiss</code> e restituisci il focus a un controllo disponibile.</> },
  ],
}
