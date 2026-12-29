import { useId, useState } from 'react'
import { Misura } from '../../src/components/Misura'
import { Slider } from '../../src/components/Slider'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const [value, setValue] = useState(50)
  return <>
    <Misura value={value} showValue arc="equal" surface={surface} aria-labelledby={id}
      color="var(--colori-semantici-brand-accent)"
      secondaryColor={surface === 'dark' ? 'var(--colori-base-neutral-50)' : 'var(--colori-base-earth-600)'} />
    <div id={id}>
      <Slider label="Succo nella miscela" value={value} onValueChange={setValue}
        surface={surface} formatValue={n => n + '%'} description={'Acqua · ' + (100 - value) + '%'} />
    </div>
  </>
}
