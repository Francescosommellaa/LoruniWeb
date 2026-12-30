import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { DatePicker } from '../../src/components/DatePicker'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'date-' + surface
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  const [review, setReview] = useState('2024-02-29')
  return <>
    <form className="select-example" onInput={() => setResult('')} onSubmit={event => {
      event.preventDefault()
      setResult(String(new FormData(event.currentTarget).get('data')))
    }} onReset={() => {
      setValue('')
      setOpen(false)
      setResult('')
    }}>
      <DatePicker id={title + '-event'} surface={surface} label="Data dell’evento" name="data" required clearable
        description="Digita 29022024 oppure apri il calendario. La spunta conferma la data."
        value={value} onValueChange={next => { setValue(next); setResult('') }}
        open={open} onOpenChange={setOpen} />
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={!!result}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
      <output className="sr-only" aria-label="Valore del modulo">{result}</output>
    </form>
    <DatePicker surface={surface} size="default" label="Data da rivedere" value={review} onValueChange={setReview}
      invalid={review === '2024-02-29'} errorMessage="Scegli una data diversa dal 29 febbraio." clearable />
  </>
}
