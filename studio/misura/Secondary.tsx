import { useId, useState } from 'react'
import { Misura } from '../../src/components/Misura'
import { Slider } from '../../src/components/Slider'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const [value, setValue] = useState(50)
  return <>
    <Misura value={value} surface={surface} aria-labelledby={id}
      color="currentColor"
      secondaryColor={surface === 'dark' ? 'var(--colori-base-neutral-800)' : 'var(--colori-base-neutral-400)'} />
    <div id={id}>
      <Slider label="Caraffa piena" value={value} onValueChange={setValue}
        surface={surface} formatValue={n => n + '%'} />
    </div>
  </>
}
