import { useId, useState } from 'react'
import { Button } from '../../src/components/Button'
import { ProgressBar } from '../../src/components/ProgressBar'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const [value, setValue] = useState(60)
  const step = (direction: number) => setValue(n => Math.max(0, Math.min(100, n + direction * 10)))
  const state = value === 100 ? 'Pronta' : value >= 70 ? 'Quasi pronta' : value ? 'In corso' : 'Da iniziare'
  const tone = value === 100 ? 'success' : value >= 70 ? 'warning' : 'info'

  return <>
    <ProgressBar id={id} label={'Infusione · ' + state} value={value} tone={tone} surface={surface} />
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dimensions-spacing-8)' }}>
      <Button variant="outline" aria-label="Diminuisci di 10 punti" aria-controls={id}
        onClick={() => step(-1)} aria-disabled={value === 0}>Diminuisci</Button>
      <Button variant="outline" aria-label="Aumenta di 10 punti" aria-controls={id}
        onClick={() => step(1)} aria-disabled={value === 100}>Aumenta</Button>
    </div>
  </>
}
