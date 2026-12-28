import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from '../src/components/Link'
import { Button } from '../src/components/Button'
import { Cursor } from '../src/components/cursor/Cursor'
import { CursorPreviews } from './CursorPreviews'
import { SmokeEffect } from '../src/components/cursor/SmokeEffect'
import { useSceneMotion } from '../src/components/cursor/pointer-surface'
import { SmokeArtwork } from './SmokeArtwork'
import './cursor-page.css'

const scenes = ['Tramonto', 'Eclissi', 'Chiaro', 'Scuro']

export function CursorPage() {
  const available = useSceneMotion()
  const [scene, setScene] = useState(0)

  return (
    <article className="components cursor-page">
      <Link className="button-back" href="#componenti" icon={ArrowLeft} iconPosition="start">Componenti</Link>
      <h1 id="titolo">Cursor <em>&amp; Smoke Effect</em></h1>
      <p className="lead" role="status">{available
        ? 'Tieni premuto e trascina sulla scena per creare il fumo.'
        : 'Gli effetti sono disattivati su questo dispositivo. Puoi comunque cambiare scena.'}</p>
      <Cursor className="smoke-lab" enabled={available}>
        <div className="smoke-stage" data-scene={scenes[scene]}>
          <div className="scene-image" data-image={scene < 2 || undefined}><SmokeArtwork scene={scenes[scene]} /></div>
          <SmokeEffect lightSurface={scenes[scene] === 'Chiaro'} />
          <div className="scene-title" aria-live="polite" aria-atomic="true">
            <span>0{scene + 1} / 04</span>
            <em>{scenes[scene]}</em>
          </div>
          <div className="scene-buttons">
            <Button icon={<ArrowLeft />} iconPosition="only" aria-label="Scena precedente" variant="secondary" size="large"
              onClick={() => setScene(i => (i + scenes.length - 1) % scenes.length)} />
            <Button icon={<ArrowRight />} iconPosition="end" size="large"
              onClick={() => setScene(i => (i + 1) % scenes.length)}>Cambia scena</Button>
          </div>
        </div>
      </Cursor>
      <CursorPreviews />
    </article>
  )
}
