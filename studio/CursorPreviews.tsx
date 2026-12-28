import { useId, useState, type ReactNode } from 'react'
import { LockKeyhole, Play } from 'lucide-react'
import { cursorAssets } from '../src/components/cursor/cursor-assets'
import { useSceneMotion } from '../src/components/cursor/pointer-surface'
import './cursor-previews.css'

type Gesture = keyof typeof cursorAssets
type Demo = {
  label: string
  description: string
  subject: ReactNode
  surface?: 'dark' | 'light'
  travel?: 'control' | 'surface' | 'slider'
  from?: Gesture
}

const button = <span className="preview-pill">Scopri</span>
const sunset = <span className="preview-sunset" />

const demos: Record<Gesture, Demo> = {
  rest: {
    label: 'Riposo', description: 'Il puntino segue il movimento del mouse.',
    surface: 'dark', travel: 'surface',
    subject: <span className="preview-lines" />,
  },
  hover: {
    label: 'Pulsante', description: 'L’anello si allarga sul pulsante.',
    subject: button,
  },
  press: {
    label: 'Pressione', description: 'L’anello si stringe quando premi.',
    subject: button, from: 'hover',
  },
  text: {
    label: 'Testo', description: 'Il cursore a I segna il punto di inserimento.',
    subject: <span className="preview-field">Vortice</span>,
  },
  image: {
    label: 'Immagine', description: 'Due angoli incorniciano il dettaglio.',
    subject: sunset, travel: 'surface',
  },
  card: {
    label: 'Card', description: 'La freccia indica che puoi aprire la card.',
    subject: <span className="preview-card">{sunset}Tramonto</span>,
  },
  link: {
    label: 'Link', description: 'La catena segnala un collegamento.',
    subject: <span className="preview-link">La carta</span>, surface: 'dark',
  },
  drag: {
    label: 'Trascinamento', description: 'Le frecce indicano dove trascinare.',
    subject: <span className="preview-slider" />, from: 'drag', travel: 'slider',
  },
  disabled: {
    label: 'Non disponibile', description: 'La barra indica che il comando è bloccato.',
    subject: <span className="preview-pill"><LockKeyhole />Esaurito</span>, surface: 'dark',
  },
}

function PreviewScene({ kind, onFinish }: { kind: Gesture; onFinish: () => void }) {
  const { subject, surface, travel, from = 'rest' } = demos[kind]
  return <span className="preview-scene" data-surface={surface} data-travel={travel} aria-hidden="true">
    <span className="preview-target" onAnimationEnd={event => {
      if (event.animationName === 'preview-travel') onFinish()
    }}>
      {subject}
      <span className="preview-point">
        {from !== kind && <img className="preview-base" src={cursorAssets[from]} alt="" />}
        <img className="preview-symbol" src={cursorAssets[kind]} alt="" />
      </span>
    </span>
  </span>
}

function Gallery({ animate }: { animate: boolean }) {
  const [playing, play] = useState<Gesture>()
  const id = useId()
  if (!animate && playing) play(undefined)

  return <div className="cursor-previews">
    {(Object.keys(demos) as Gesture[]).map(kind => {
      const { label, description } = demos[kind]
      const descriptionId = id + kind
      return <button key={kind} type="button" aria-disabled={!animate} aria-label={animate ? 'Riproduci ' + label : label}
        aria-describedby={descriptionId} data-preview={kind} data-playing={playing === kind || undefined}
        onPointerEnter={event => { if (animate && event.pointerType === 'mouse') play(kind) }}
        onFocus={event => { if (animate && event.currentTarget.matches(':focus-visible')) play(kind) }}
        onClick={() => { if (animate) play(kind) }}>
        <PreviewScene kind={kind} onFinish={() => { if (playing === kind) play(undefined) }} />
        <span className="preview-caption">
          <span>{label}</span>
          {animate && <Play aria-hidden="true" />}
          <span className="preview-description" id={descriptionId}>{description}</span>
        </span>
      </button>
    })}
  </div>
}

export function CursorPreviews() {
  const animate = useSceneMotion()
  return <section className="cursor-examples" aria-labelledby="gestures-title">
    <h2 id="gestures-title">Gesti del cursore</h2>
    <p>{animate ? 'Passa su un esempio o toccalo per vedere come cambia il cursore.' : 'Come cambia il cursore a seconda del gesto.'}</p>
    <Gallery animate={animate} />
  </section>
}
