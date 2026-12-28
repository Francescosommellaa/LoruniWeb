import { useState } from 'react'
import { ArrowUpRight, Check, LockKeyhole, Play, Plus } from 'lucide-react'
import { cursorAssets } from './cursor-assets'
import { useSceneMotion } from './pointer-surface'
import './cursor-previews.css'

const demos = [
  { kind: 'rest', label: 'Riposo', element: <span className="preview-lines" /> },
  { kind: 'hover', label: 'Pulsante', element: <span className="preview-pill">Scopri</span> },
  { kind: 'press', label: 'Pressione', element: <span className="preview-add"><Plus /><Check /></span> },
  { kind: 'text', label: 'Testo', element: <span className="preview-field">Vortice</span> },
  { kind: 'image', label: 'Immagine', element: <span className="preview-sunset" /> },
  { kind: 'card', label: 'Card', element: <span className="preview-card"><span /> Tramonto <ArrowUpRight /></span> },
  { kind: 'link', label: 'Link', element: <span className="preview-link">La carta <ArrowUpRight /></span> },
  { kind: 'drag', label: 'Trascinamento', element: <span className="preview-slider" /> },
  { kind: 'disabled', label: 'Non disponibile', element: <span className="preview-pill"><LockKeyhole />Esaurito</span> },
] as const

type Gesture = keyof typeof cursorAssets

function Gallery({ animate }: { animate: boolean }) {
  const [playing, play] = useState<Gesture>()
  if (!animate && playing) play(undefined)
  return <div className="cursor-previews">
    {demos.map(({ kind, label, element }) =>
      <button key={kind} type="button" aria-disabled={!animate} aria-label={animate ? 'Riproduci ' + label : label}
        data-preview={kind} data-playing={playing === kind || undefined}
        onPointerEnter={event => { if (animate && event.pointerType === 'mouse') play(kind) }}
        onFocus={event => { if (animate && event.currentTarget.matches(':focus-visible')) play(kind) }}
        onClick={() => { if (animate) play(kind) }}>
        <span className="preview-scene" aria-hidden="true">
          {element}
          <span className="preview-point" onAnimationEnd={event => {
            if (event.target === event.currentTarget && playing === kind) play(undefined)
          }}>
            <img className="preview-base" src={cursorAssets.rest} alt="" />
            <img className="preview-symbol" src={cursorAssets[kind]} alt="" />
          </span>
        </span>
        <span className="preview-caption">{label}{animate && <Play aria-hidden="true" />}</span>
      </button>)}
  </div>
}

export function CursorPreviews() {
  const animate = useSceneMotion()
  return <section className="cursor-examples" aria-labelledby="gestures-title">
    <h2 id="gestures-title">Gesti del cursore</h2>
    <p>{animate ? 'Passa su un esempio o toccalo per vedere il gesto al rallentatore.' : 'I nove stati del cursore, in dettaglio.'}</p>
    <Gallery animate={animate} />
  </section>
}
