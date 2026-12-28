import { useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { Button } from '../src/components/Button'
import { Cursor, SmokeEffect, type SmokeMode } from './SmokeEffect'
import { usePointerEffects } from './pointer-surface'
import { SmokeArtwork } from './SmokeArtwork'
import './cursor-page.css'

const scenes = ['Tramonto', 'Eclissi', 'Chiaro', 'Scuro']
const controls = [
  ['intensity', 'Intensità', 0, 100, 1, '%'],
  ['blur', 'Sfocatura', 0, 10, .5, ' px'],
  ['spread', 'Diffusione', 45, 145, 1, '%'],
  ['duration', 'Dissolvenza', 200, 1600, 50, ' ms'],
] as const
const defaults = { intensity: 80, blur: 3, spread: 100, duration: 850 }
const modes = ['Velo', 'Vortice', 'Brace'] as const

export function CursorPage() {
  const available = usePointerEffects()
  const [mode, setMode] = useState<SmokeMode>('Velo')
  const [scene, setScene] = useState(0)
  const [cursor, setCursor] = useState(true)
  const [original, setOriginal] = useState(false)
  const [settings, setSettings] = useState(defaults)
  const active = available && !original

  return (
    <article className="components cursor-page">
      <a className="button-back" href="#componenti"><ArrowLeft /> Componenti</a>
      <h1 id="titolo">Cursor <em>&amp; Smoke Effect</em></h1>
      <p className="lead" role="status">{available
        ? 'Muovi il mouse sulla scena e cambia direzione. Scegli Originale per confrontare il risultato.'
        : 'Gli effetti sono disattivati su questo dispositivo. Puoi comunque cambiare scena.'}</p>
      <div className="smoke-lab">
        <div className="smoke-stage" data-scene={scenes[scene]}>
          <SmokeArtwork scene={scenes[scene]} />
          {active && <SmokeEffect mode={mode} settings={settings} />}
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
          {active && cursor && <Cursor />}
        </div>
        <div className="smoke-settings">
          <div className="smoke-row">
            <h2>Esperimento</h2>
            <button type="button" className="compare" aria-pressed={original} disabled={!available}
              onClick={() => setOriginal(value => !value)}>Originale</button>
          </div>
          <fieldset disabled={!active}>
            <div className="smoke-modes" role="radiogroup" aria-label="Fumo">
              {modes.map(name =>
                <label key={name}>
                  <input type="radio" name="smoke" checked={mode === name} onChange={() => setMode(name)} />
                  {name}
                </label>)}
            </div>
            {controls.map(([key, label, min, max, step, unit]) =>
              <label className="smoke-range" key={key}>
                <span className="smoke-row">{label}<span aria-hidden="true">{settings[key]}{unit}</span></span>
                <input type="range" min={min} max={max} step={step} value={settings[key]}
                  aria-valuetext={settings[key] + unit}
                  onChange={event => setSettings({ ...settings, [key]: event.target.valueAsNumber })} />
              </label>)}
            <div className="smoke-row smoke-bottom">
              <label><input type="checkbox" checked={cursor} onChange={() => setCursor(!cursor)} />Cursore</label>
              <button type="button" onClick={() => {
                setMode('Velo')
                setCursor(true)
                setSettings(defaults)
              }}><RotateCcw aria-hidden="true" />Ripristina</button>
            </div>
          </fieldset>
        </div>
      </div>
    </article>
  )
}
