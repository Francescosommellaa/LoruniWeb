import { useRef, useState } from 'react'
import { CircleAlert } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'

const garnishes = [
  { label: 'Menta', value: 'menta', disabled: false },
  { label: 'Arancia', value: 'arancia', disabled: false },
  { label: 'Limone', value: 'limone', disabled: true },
]
const initial = ['menta', 'limone']
const available = garnishes.filter(item => !item.disabled)

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [values, setValues] = useState(initial)
  const [attempted, setAttempted] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const master = useRef<HTMLInputElement>(null)
  const count = available.filter(item => values.includes(item.value)).length
  const all = count > 0 && count === available.length
  const error = attempted && !count
  const message = 'guarnizioni-' + surface

  return <form className="select-example" onChange={() => setConfirmed(false)}
    onInvalid={event => {
      event.preventDefault()
      setAttempted(true)
      if (event.target instanceof HTMLInputElement) event.target.focus()
    }}
    onSubmit={event => {
      event.preventDefault()
      setAttempted(true)
      if (!count) return master.current?.focus()
      setConfirmed(true)
    }}
    onReset={() => {
      setValues(initial)
      setAttempted(false)
      setConfirmed(false)
    }}>
    <fieldset className="loruni-field" data-surface={surface} data-validation={error ? 'error' : undefined}
      aria-invalid={error || undefined} aria-describedby={error ? message : undefined}>
      <legend>Guarnizioni</legend>
      <Checkbox surface={surface} label="Tutte le guarnizioni" ref={master}
        checked={all} indeterminate={count > 0 && !all} disabled={!available.length}
        onCheckedChange={next => setValues(garnishes.filter(item =>
          item.disabled ? values.includes(item.value) : next).map(item => item.value))} />
      <div className="checkbox-options">
        {garnishes.map(item => <Checkbox key={item.value} surface={surface} {...item}
          name="guarnizione" checked={values.includes(item.value)}
          onCheckedChange={next => setValues(current => next
            ? [...current, item.value] : current.filter(value => value !== item.value))} />)}
      </div>
      <div className="field-status" role={error ? 'alert' : undefined} aria-hidden={!error} id={message}>
        <CircleAlert aria-hidden="true" />Scegli almeno una guarnizione.
      </div>
    </fieldset>
    <Checkbox surface={surface} label="Confermo di aver controllato le guarnizioni disponibili"
      description="La conferma è obbligatoria anche quando scegli tutto."
      required name="conferma" value="si" errorMessage="Conferma le guarnizioni prima di proseguire." />
    <div className="select-actions">
      <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
      <Button type="reset" variant="outline" size="small">Ripristina</Button>
    </div>
  </form>
}
