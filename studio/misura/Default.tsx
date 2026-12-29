import { useId, useState } from 'react'
import { Misura } from '../../src/components/Misura'
import { Slider } from '../../src/components/Slider'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const [value, setValue] = useState(50)
  return <>
    <div className="misura-row">
      {([20, 32, 64, 128] as const).map(size =>
        <Misura key={size} size={size} value={value} surface={surface} aria-labelledby={id} />
      )}
    </div>
    <div id={id}>
      <Slider label="Bicchiere pieno" value={value} onValueChange={setValue}
        surface={surface} formatValue={n => n + '%'} />
    </div>
  </>
}
