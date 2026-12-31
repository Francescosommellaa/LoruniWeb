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
      description: 'Scegli Small, Medium o Large e prova un pulsante o un collegamento. Il banner segue il tema dello Studio. Con il mouse puoi spostare la luce sull’avviso.',
      demo: <Cursor enabled><Preview /></Cursor>,
      code: code(anteprima) },
    { id: 'disabled', title: 'Azioni disabilitate',
      description: 'L’avviso resta leggibile. Il pulsante e il collegamento sono bloccati.',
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
    { label: 'Chiusura', text: <>Con <code>dismissible</code> puoi chiudere l’avviso. Se gestisci <code>visible</code>, aggiorna lo stato in <code>onDismiss</code> e restituisci il focus a un controllo disponibile.</> },
  ],
}
