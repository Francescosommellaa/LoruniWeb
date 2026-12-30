import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { TimePicker } from '../../src/components/TimePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'time-' + surface
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  const [review, setReview] = useState('19:30')
  return <>
    <form className="select-example" onInput={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      setResult(String(new FormData(event.currentTarget).get('orario')))
    }} onReset={() => {
      setValue('')
      setOpen(false)
      setResult('')
    }}>
      <TimePicker id={title + '-event'} surface={surface} label="Inizio serata" name="orario" required clearable
        description="Digita 2037 o apri l’orologio. La spunta conferma l’orario."
        value={value} onValueChange={next => { setValue(next); setResult('') }}
        open={open} onOpenChange={next => { setOpen(next); if (next) setResult('') }} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
      <output className="sr-only" aria-label="Valore del modulo">{result}</output>
    </form>
    <TimePicker surface={surface} size="default" label="Orario da rivedere" value={review} onValueChange={setReview}
      invalid={review === '19:30'} errorMessage="Scegli un orario diverso dalle 19:30." clearable />
  </>
}
