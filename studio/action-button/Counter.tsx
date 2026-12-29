import { useId, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  const id = useId()
  const [count, setCount] = useState(2)

  function change(direction: -1 | 1) {
    setCount(current => Math.min(8, Math.max(1, current + direction)))
  }

  return <div className="action-bar" style={{ maxWidth: '16rem' }}>
    <ActionButton action="decrement" variant="outline" aria-label="Diminuisci bicchieri"
      aria-controls={id} onStep={change} repeatOnHold aria-disabled={count === 1} />
    <output id={id} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {count} {count === 1 ? 'bicchiere' : 'bicchieri'}
    </output>
    <ActionButton action="increment" variant="outline" aria-label="Aumenta bicchieri"
      aria-controls={id} onStep={change} repeatOnHold aria-disabled={count === 8} />
  </div>
}
