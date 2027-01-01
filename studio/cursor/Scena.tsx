import { useId, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { ActionButton } from '../../src/components/ActionButton'
import { Button } from '../../src/components/Button'
import { Cursor } from '../../src/components/cursor/Cursor'
import { cursorAssets } from '../../src/components/cursor/cursor-assets'
import { SmokeEffect } from '../../src/components/cursor/SmokeEffect'
import { useSceneMotion } from '../../src/components/cursor/pointer-surface'
import { SmokeArtwork } from '../SmokeArtwork'

const scenes = ['Tramonto', 'Eclissi', 'Chiaro', 'Scuro']

export function Esempio() {
  const available = useSceneMotion()
  const sceneId = useId()
  const [scene, setScene] = useState(0)

  return (
    <>
      <p className="scene-help" role="status">{available
        ? <><span className="gesture-key" aria-hidden="true"><img alt="" src={cursorAssets.draw} /></span>
          Tieni premuto e trascina sull’immagine. Al rilascio la scia svanisce.</>
        : 'La scia è disattivata. Puoi comunque cambiare scena.'}</p>
      <Cursor className="smoke-lab" enabled={available}>
        <div className="smoke-stage" data-scene={scenes[scene]}>
          <div id={sceneId} className="scene-image" data-image="">
            <SmokeArtwork scene={scenes[scene]} />
            <SmokeEffect key={scene} lightSurface={scenes[scene] === 'Chiaro'} />
          </div>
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
    </>
  )
}
