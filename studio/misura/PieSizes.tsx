import { useState } from 'react'
import { Misura } from '../../src/components/Misura'
import { Slider } from '../../src/components/Slider'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [value, setValue] = useState(50)
  return <>
    <div className="misura-pie-grid">
      {[13, 16, 24, 32].map(size =>
        <span className="misura-inline" key={size}>
          <Misura variant="pie" size={size} value={value} />
          {value}% · {size} px
        </span>
      )}
    </div>
    <div>
      <Slider label="Percentuale" value={value} onValueChange={setValue}
        surface={surface} formatValue={n => n + '%'} />
    </div>
  </>
}
