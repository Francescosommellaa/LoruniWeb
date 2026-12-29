import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react'
import { Button } from '../src/components/Button'
import { Switch } from '../src/components/Switch'

export function Preferences({ surface }: { surface: 'light' | 'dark' }) {
  const [alerts, setAlerts] = useState(false)
  const [result, setResult] = useState('')

  return (
    <form className="select-example" onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const names = [data.has('avvisi') && 'Avvisi', data.has('suoni') && 'Suoni'].filter(Boolean)
      setResult(names.join(', ') || 'Nessuna preferenza attiva')
    }} onReset={() => {
      setAlerts(false)
      setResult('')
    }}>
      <Switch surface={surface} label="Avvisi" labelPosition="start"
        checked={alerts} onCheckedChange={setAlerts} name="avvisi" value="si"
        description="Mostra un avviso al termine di ogni preparazione." />
      <Switch surface={surface} label="Suoni" defaultChecked name="suoni" value="si" />
      <Switch surface={surface} label="Vibrazione" name="vibrazione" value="si" disabled />
      <Switch surface={surface} label="Segnale luminoso" name="luce" value="si" disabled defaultChecked />
      <div className="select-actions">
        <Button type="submit" size="small">Verifica</Button>
        <Button type="reset" variant="secondary" size="small">Ripristina</Button>
      </div>
      <output>{result}</output>
    </form>
  )
}

const options = [
  { value: 'left', label: 'Sinistra', Icon: AlignLeft, disabled: true },
  { value: 'center', label: 'Centro', Icon: AlignCenter },
  { value: 'right', label: 'Destra', Icon: AlignRight, disabled: true },
] as const

const surface = document.documentElement.dataset.surface === 'dark' ? 'dark' : 'light'
createRoot(document.getElementById('root')!).render(
  <section className="switch-stack" aria-label={surface === 'dark' ? 'Fondo scuro' : 'Fondo chiaro'}>
    <Preferences surface={surface} />
    {[false, true].map(disabled =>
      <Switch key={String(disabled)} options={options} surface={surface} disabled={disabled}
        aria-label={disabled ? 'Blocco completo' : 'Due bloccate'} value="center"
        onValueChange={() => { throw Error('Scelta bloccata') }} />)}
  </section>,
)
