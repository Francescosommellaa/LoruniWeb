import { useState } from 'react'
import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [agrumi, scegliAgrumi] = useState(false)
  const [erbe, scegliErbe] = useState(false)

  return (
    <Fieldset legend="Aromi" surface={surface}
      message={agrumi || erbe ? undefined : { tone: 'error', text: 'Scegli almeno un aroma.' }}>
      <Checkbox label="Agrumi" surface={surface} checked={agrumi} onCheckedChange={scegliAgrumi} />
      <Checkbox label="Erbe" surface={surface} checked={erbe} onCheckedChange={scegliErbe} />
    </Fieldset>
  )
}
