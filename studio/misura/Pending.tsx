import { useId, useState } from 'react'
import { Misura } from '../../src/components/Misura'
import { Button } from '../../src/components/Button'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const [pending, setPending] = useState(true)
  return <>
    <span id={id} role="status">{pending ? 'Calcolo della scorta…' : 'Scorta disponibile · 72%'}</span>
    <div className="misura-row">
      {([20, 32, 64, 128] as const).map(size =>
        <Misura key={size} size={size} surface={surface} aria-labelledby={id}
          {...(pending ? { indeterminate: true } : { value: 72 })} />
      )}
    </div>
    <Button variant="outline" onClick={() => setPending(!pending)}>
      {pending ? 'Mostra risultato' : 'Ricalcola'}
    </Button>
  </>
}
