import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { RangeSlider, type RangeValue } from '../../src/components/RangeSlider'

const percent = (n: number) => n + '%'
const degrees = (n: number) => n.toLocaleString('it-IT') + ' °C'
const initial = [25, 75] as const

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'range-slider-' + surface
  const [values, setValues] = useState<RangeValue>(initial)
  const [confirmed, setConfirmed] = useState<RangeValue>(initial)
  const [result, setResult] = useState('')
  return <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const intensity = data.getAll('intensita').map(Number).map(percent).join(' – ')
    const temperature = data.getAll('temperatura').map(Number).map(degrees).join(' – ')
    setResult('Intensità ' + intensity + ' · Temperatura ' + temperature)
  }} onReset={() => {
    setValues(initial)
    setConfirmed(initial)
    setResult('')
  }}>
    <div>
      <RangeSlider label="Intensità" surface={surface} id={title + '-intensita'} name="intensita"
        value={values} onValueChange={next => { setValues(next); setResult('') }} onValueCommit={setConfirmed}
        formatValue={percent} marks={[0, 25, 50, 75, 100]}
        description="Scegli il minimo e il massimo. Puoi fermarti anche tra due tacche." />
      <p className="slider-confirmed">Ultima conferma <strong>{confirmed.map(percent).join(' – ')}</strong></p>
    </div>
    <RangeSlider label="Temperatura" surface={surface} name="temperatura" min={-10} max={10}
      defaultValue={[-2.5, 5]} step={0.1} formatValue={degrees} showLimits onValueChange={() => setResult('')} />
    <RangeSlider label="Volume" surface={surface} name="volume" defaultValue={[20, 60]} formatValue={percent} disabled />
    <div className="select-actions">
      <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
      <Button type="reset" variant="outline" size="small">Ripristina</Button>
    </div>
    <output className="sr-only">{result}</output>
  </form>
}
