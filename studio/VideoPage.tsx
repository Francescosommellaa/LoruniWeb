import { Button } from '../src/components/Button'
import { Video } from '../src/components/Video'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import film from './vermilion.mp4'
import cover from './vermilion.webp'

const label = 'Vermilion · Una ciliegia nella coppa rossa, poi il marchio Loruni al tramonto'
const clip = { src: film, poster: cover, label }

function example(id: string, title: string, description: string, mode: 'loop' | 'once' | 'external') {
  const external = mode === 'external'
  const options = external ? ' controls={false}' : mode === 'once' ? ' loop={false}' : ''
  return {
    id, title, description,
    demo: <Cursor enabled buttonStates className="example-row">
      <StudioSurface.Consumer>{surface => external
        ? <Video {...clip} surface={surface} controls={false}>
          {({ action, playing, toggle }) => <Button data-cursor-action={playing ? 'pause' : 'play'} onClick={toggle}>{action}</Button>}
        </Video>
        : <Video {...clip} surface={surface} loop={mode === 'loop'} />}
      </StudioSurface.Consumer>
    </Cursor>,
    code: `${external ? "import { Button } from './components/Button'\n" : ''}import { Video } from './components/Video'

export function Esempio({ src, poster, surface }: { src: string, poster: string, surface?: 'light' | 'dark' }) {
  return (
    <Video src={src} poster={poster} surface={surface}${options}
      label="${label}"${external ? `>
      {({ action, playing, toggle }) => <Button data-cursor-action={playing ? 'pause' : 'play'} onClick={toggle}>{action}</Button>}
    </Video>` : ' />'}
  )
}`,
  }
}

export const videoGuide: ComponentGuide = {
  description: 'Mostra un breve filmato senza audio e lascia a chi guarda la scelta di avviarlo.',
  examples: [
    example('base', 'Riproduzione in loop',
      'Fai clic sul video per avviare o mettere in pausa i 12 secondi di Vermilion. Trascina sul fotogramma per disegnare la scia o sulla barra per scegliere un punto.', 'loop'),
    example('senza-ripetizione', 'Senza ripetizione',
      'Il filmato si ferma sull’ultimo fotogramma. Premi Rivedi per tornare all’inizio.', 'once'),
    example('senza-controlli', 'Senza controlli integrati',
      'Un pulsante sotto il filmato sostituisce la barra dei comandi.', 'external'),
  ],
  practices: [
    { label: 'Copertina', text: <>Usa percorsi locali che iniziano con <code>/</code> per <code>src</code> e <code>poster</code>. Scegli un fotogramma in 16∶9 che racconti la scena prima del caricamento.</> },
    { label: 'Contenuto', text: <>Descrivi in <code>label</code> cosa accade nel video. Per parlato o suoni importanti scegli un lettore con audio e sottotitoli.</> },
    { label: 'Movimento', text: <>Usa <code>loop=&#123;false&#125;</code> quando il racconto ha una fine. Con movimento ridotto la ripetizione si disattiva e il video in corso si ferma.</> },
    { label: 'Tastiera', text: 'Mantieni sempre raggiungibile la pausa con Tab. Nella barra usa le frecce per scorrere il video e Inizio o Fine per raggiungere gli estremi.' },
  ],
}
