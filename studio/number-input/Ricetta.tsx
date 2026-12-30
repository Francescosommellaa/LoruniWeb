import { useState } from 'react'
import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [dosi, setDosi] = useState(2)
  return <>
    <NumberInput surface={surface} label="Dosi da preparare" mode="contatore"
      required min={1} max={12} defaultValue={2} onValueCommit={value => { if (value !== null) setDosi(value) }}
      errorMessage="Scegli da 1 a 12 dosi." />
    <NumberInput surface={surface} label="Succo di lime" value={dosi * 20}
      readOnly showControls={false} suffix="ml" />
    <NumberInput surface={surface} label="Acqua frizzante" value={dosi * 80}
      readOnly showControls={false} suffix="ml" />
  </>
}
