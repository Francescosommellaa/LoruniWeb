import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Scena } from './cursor/Scena'
import scena from './cursor/Scena.tsx?raw'
import { CursorPreviews as Gesti } from './CursorPreviews'
import gesti from './CursorPreviews.tsx?raw'
import './cursor-previews.css'
import './cursor-page.css'

const code = (source: string) => source.replaceAll(/(?:\.\.\/)+src\/components\//g, './components/')
  .replace("from '../SmokeArtwork'", "from '../studio/SmokeArtwork'").trim()

export const cursorGuide: ComponentGuide = {
  description: 'Usa Cursor per indicare i gesti disponibili e Smoke Effect per disegnare una scia durante il trascinamento.',
  examples: [
    { id: 'scena', title: 'Scia di fumo',
      description: 'Cambia scena per provare le due illustrazioni e i fondi chiaro e scuro.',
      demo: <div className="scene-example"><Scena /></div>,
      code: code(scena) },
    { id: 'gesti', title: 'Gesti del cursore',
      description: 'Passa con il mouse sui controlli e provali. Con il tocco puoi usarli direttamente.',
      demo: <StudioSurface.Consumer>{surface => <Gesti surface={surface} />}</StudioSurface.Consumer>,
      code: code(gesti) },
  ],
  practices: [
    { label: 'Gesti', text: 'Scegli il cursore in base all’azione disponibile. Mantieni sempre visibili l’etichetta e lo stato del controllo, anche quando il puntatore cambia.' },
    { label: 'Trascinamento', text: <>Limita la scia alla scena. Lascia liberi i pulsanti e mantieni lo zoom a due dita. Adatta il colore del fumo al fondo con <code>lightSurface</code>.</> },
    { label: 'Accessibilità', text: 'Rendi i comandi utilizzabili anche con la tastiera. Con movimento ridotto o colori forzati conserva il puntatore di sistema e disattiva la scia.' },
  ],
}
