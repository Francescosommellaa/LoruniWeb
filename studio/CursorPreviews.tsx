import { useState } from 'react'
import { ArrowUpRight, Check, LockKeyhole, Play, Plus } from 'lucide-react'
import { cursorAssets } from './Cursor'
import { useSmokeEffects } from './pointer-surface'
import './cursor-previews.css'

const demos = [
  ['rest', 'Riposo', <span className="preview-lines" />],
  ['hover', 'Pulsante', <span className="preview-pill">Scopri</span>],
  ['press', 'Pressione', <span className="preview-add"><Plus /><Check /></span>],
  ['text', 'Testo', <span className="preview-field">Vortice</span>],
  ['image', 'Immagine', <span className="preview-sunset" />],
  ['card', 'Card', <span className="preview-card"><span /> Tramonto <ArrowUpRight /></span>],
  ['link', 'Link', <span className="preview-link">La carta <ArrowUpRight /></span>],
  ['drag', 'Trascinamento', <span className="preview-slider" />],
  ['disabled', 'Non disponibile', <span className="preview-pill"><LockKeyhole />Esaurito</span>],
] as const

type Gesture = keyof typeof cursorAssets

function Gallery({ animate }: { animate: boolean }) {
  const [playing, play] = useState<Gesture>()
  if (!animate && playing) play(undefined)
  return <div className="cursor-previews">
    {demos.map(([kind, label, element]) =>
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
  const animate = useSmokeEffects()
  return <section className="cursor-examples" aria-labelledby="gestures-title">
    <h2 id="gestures-title">Gesti del cursore</h2>
    <p>{animate ? 'Passa su un esempio o toccalo per vedere il gesto al rallentatore.' : 'I nove stati del cursore, in dettaglio.'}</p>
    <Gallery animate={animate} />
  </section>
}
