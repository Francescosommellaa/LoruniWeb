import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Scena } from './cursor/Scena'
import scena from './cursor/Scena.tsx?raw'
import { CursorPreviews as Gesti } from './CursorPreviews'
import gesti from './CursorPreviews.tsx?raw'
import { Esempio as Filmato } from './cursor/Filmato'
import filmato from './cursor/Filmato.tsx?raw'
import film from './vermilion.mp4'
import poster from './vermilion.webp'
import { cursorAssets } from '../src/components/cursor/cursor-assets'
import './cursor-previews.css'
import './cursor-page.css'

const code = (source: string) => source.replaceAll(/(?:\.\.\/)+src\/components\//g, './components/')
  .replace("from '../SmokeArtwork'", "from '../studio/SmokeArtwork'").trim()

export const cursorGuide: ComponentGuide = {
  description: 'Il cursore indica le azioni disponibili in tutto lo Studio. Trascina sulle foto e sui video grandi per disegnare con il fumo.',
  examples: [
    { id: 'scena', title: 'Scia di fumo',
      demo: <div className="scene-example"><Scena /></div>,
      code: code(scena) },
    { id: 'gesti', title: 'Gesti del cursore',
      description: 'Prova i comandi con il mouse, il tocco o la tastiera. I link, le chiamate e i download sono simulati.',
      demo: <StudioSurface.Consumer>{surface => <Gesti surface={surface} />}</StudioSurface.Consumer>,
      code: code(gesti) },
    { id: 'video', title: 'Riproduci e metti in pausa',
      description: <span className="video-help"><span className="gesture-key" aria-hidden="true">
        <img alt="" src={cursorAssets.play} /><img alt="" src={cursorAssets.pause} />
      </span>Premi il pulsante sotto il video. Il simbolo cambia anche se tieni fermo il mouse. Trascina sul filmato per disegnare senza interromperlo.</span>,
      demo: <Filmato src={film} poster={poster} />,
      code: code(filmato) },
  ],
  practices: [
    { label: 'Destinazioni', text: 'La freccia obliqua indica un’altra pagina o scheda. La catena rimanda a un punto della pagina. La freccia a destra apre una finestra qui o fa avanzare, come in Cambia scena.' },
    { label: 'Gesti', text: 'Scegli il cursore in base all’azione disponibile. Mantieni sempre visibili l’etichetta e lo stato del controllo, anche quando il puntatore cambia.' },
    { label: 'Trascinamento', text: <>Usa <code>SmokeEffect</code> solo nel riquadro di una grande immagine. Video lo include già. Lascia fuori dal riquadro testo, comandi e miniature. Mantieni lo zoom a due dita.</> },
    { label: 'Accessibilità', text: 'Rendi i comandi utilizzabili anche con la tastiera. Con movimento ridotto o colori forzati conserva il puntatore di sistema e disattiva la scia.' },
  ],
}
