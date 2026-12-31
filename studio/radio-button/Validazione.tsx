import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { RadioButton, RadioGroup } from '../../src/components/RadioButton'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const title = 'radio-' + surface
  const [glass, setGlass] = useState('coppa')
  const [confirmed, setConfirmed] = useState(false)
  return <>
    <RadioGroup surface={surface} label="Bicchiere" name={title + '-bicchiere'}
      value={glass} onValueChange={setGlass} invalid={glass === 'coppa'}
      errorMessage="Per questo cocktail scegli un tumbler.">
      <RadioButton value="coppa" label="Coppa" />
      <RadioButton value="tumbler" label="Tumbler" />
    </RadioGroup>
    <form className="select-example" onChange={() => setConfirmed(false)} onReset={() => setConfirmed(false)}
      onSubmit={event => {
        event.preventDefault()
        setConfirmed(true)
      }}
      onInvalid={event => {
        event.preventDefault()
        event.currentTarget.querySelector<HTMLInputElement>('input:enabled')?.focus()
      }}>
      <RadioGroup surface={surface} label="Ghiaccio" name="ghiaccio" size="touch" required
        description="Scegli una sola opzione." errorMessage="Scegli il tipo di ghiaccio.">
        <RadioButton id={title + '-cubetti'} value="cubetti" label="Cubetti" />
        <RadioButton value="tritato" label="Tritato" disabled />
        <RadioButton value="senza" label="Senza ghiaccio" description="Servito in un bicchiere freddo." />
      </RadioGroup>
      <div className="select-actions">
        <Button type="submit" size="small" confirmed={confirmed}>Verifica</Button>
        <Button type="reset" variant="outline" size="small">Ripristina</Button>
      </div>
    </form>
  </>
}
