import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react'
import { Button } from '../src/components/Button'
import { Cursor } from './Cursor'
import { CursorPreviews } from './CursorPreviews'
import { SmokeEffect } from './SmokeEffect'
import { usePointerEffects, useSmokeEffects } from './pointer-surface'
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

export function CursorPage() {
  const available = useSmokeEffects()
  const pointer = usePointerEffects()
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
        ? 'Tieni premuto e trascina sulla scena per creare il fumo. Scegli Originale per confrontare il risultato.'
        : 'Gli effetti sono disattivati su questo dispositivo. Puoi comunque cambiare scena.'}</p>
      <Cursor className="smoke-lab" enabled={active && cursor}>
        <div className="smoke-stage" data-scene={scenes[scene]}>
          <div className="scene-image" data-image={scene < 2 || undefined}><SmokeArtwork scene={scenes[scene]} /></div>
          {active && <SmokeEffect settings={settings} />}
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
        <div className="smoke-settings">
          <div className="smoke-row">
            <h2>Vortice</h2>
            <button type="button" className="compare" aria-pressed={original} disabled={!available}
              onClick={() => setOriginal(value => !value)}>Originale</button>
          </div>
          <fieldset disabled={!active}>
            {controls.map(([key, label, min, max, step, unit]) =>
              <div className="smoke-range" key={key}>
                <span className="smoke-row"><label htmlFor={key}>{label}</label><span aria-hidden="true">{settings[key]}{unit}</span></span>
                <input id={key} type="range" min={min} max={max} step={step} value={settings[key]}
                  aria-valuetext={settings[key] + unit}
                  onChange={event => setSettings({ ...settings, [key]: event.target.valueAsNumber })} />
              </div>)}
            <div className="smoke-row smoke-bottom">
              {pointer && <label><input type="checkbox" checked={cursor} onChange={() => setCursor(!cursor)} />Cursore</label>}
              <button type="button" onClick={() => {
                setCursor(true)
                setSettings(defaults)
              }}><RotateCcw aria-hidden="true" />Ripristina</button>
            </div>
          </fieldset>
        </div>
        <div className="gesture-samples">
          <label>Campo di testo
            <input type="text" defaultValue="Vortice" maxLength={32} autoComplete="off" spellCheck="false" />
          </label>
          <button type="button" data-card="" onClick={() => setScene(i => (i + 1) % scenes.length)}>
            <span className="scene-swatch" data-scene={scenes[(scene + 1) % scenes.length]} />
            <span>Scena successiva<strong>{scenes[(scene + 1) % scenes.length]}</strong></span>
            <ArrowRight aria-hidden="true" />
          </button>
          <a href="#componenti/button">Button <ArrowUpRight aria-hidden="true" /></a>
        </div>
      </Cursor>
      <CursorPreviews />
    </article>
  )
}
