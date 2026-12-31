import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Slider } from '../../src/components/Slider'

const percent = (n: number) => n + '%'
const degrees = (n: number) => n.toLocaleString('it-IT') + ' °C'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'slider-' + surface
  const [intensity, setIntensity] = useState(50)
  const [confirmed, setConfirmed] = useState(50)
  const [result, setResult] = useState('')
  return <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setResult('Intensità ' + percent(Number(data.get('intensita'))) + ' · Temperatura ' + degrees(Number(data.get('temperatura'))))
  }} onReset={() => {
    setIntensity(50)
    setConfirmed(50)
    setResult('')
  }}>
    <div>
      <Slider label="Intensità" surface={surface} name="intensita" id={title + '-intensita'}
        description="Tra una tacca e l’altra puoi scegliere ogni punto percentuale."
        value={intensity} onValueChange={setIntensity} onValueCommit={setConfirmed}
        formatValue={percent} marks={[0, 25, 50, 75, 100]} />
      <p className="slider-confirmed">Ultima conferma <strong>{percent(confirmed)}</strong></p>
    </div>
    <Slider label="Temperatura" surface={surface} name="temperatura"
      min={-10} max={10} step={0.1} defaultValue={-2.5} formatValue={degrees} showLimits />
    <Slider label="Volume" surface={surface} name="volume" defaultValue={60} formatValue={percent} disabled />
    <div className="select-actions">
      <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
      <Button type="reset" variant="outline" size="small">Ripristina</Button>
    </div>
    <output className="sr-only">{result}</output>
  </form>
}
