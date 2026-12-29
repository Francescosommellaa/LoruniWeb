import { useId, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ActionButton } from '../src/components/ActionButton'
import { ComponentsLink } from './ComponentsLink'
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
  const sceneId = useId()
  const [scene, setScene] = useState(0)

  return (
    <article className="components cursor-page">
      <ComponentsLink />
      <h1 id="titolo">Cursor <em>&amp; Smoke Effect</em></h1>
      <p className="lead" role="status">{available
        ? 'Tieni premuto e trascina sulla scena per creare il fumo.'
        : 'Gli effetti sono disattivati su questo dispositivo. Puoi comunque cambiare scena.'}</p>
      <Cursor className="smoke-lab" enabled={available}>
        <div className="smoke-stage" data-scene={scenes[scene]}>
          <div id={sceneId} className="scene-image" data-image={scene < 2 || undefined}><SmokeArtwork scene={scenes[scene]} /></div>
          <SmokeEffect lightSurface={scenes[scene] === 'Chiaro'} />
          <div className="scene-title" aria-live="polite" aria-atomic="true">
            <span>0{scene + 1} / 04</span>
            <em>{scenes[scene]}</em>
          </div>
          <div className="scene-buttons">
            <ActionButton action="left" aria-controls={sceneId} aria-label="Scena precedente" variant="secondary" size="large"
              onStep={step => setScene(i => (i + scenes.length + step) % scenes.length)} />
            <Button icon={<ArrowRight />} iconPosition="end" size="large"
              onClick={() => setScene(i => (i + 1) % scenes.length)}>Cambia scena</Button>
          </div>
        </div>
      </Cursor>
      <CursorPreviews />
    </article>
  )
}
