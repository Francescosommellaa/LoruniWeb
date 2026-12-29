import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { ProgressBar } from '../../src/components/ProgressBar'

const phases = ['Ingredienti', 'Miscelazione', 'Filtraggio', 'Guarnizione']

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [step, setStep] = useState(1)
  const done = step === phases.length
  return <>
    <ProgressBar label="Preparazione di Luna" surface={surface}
      value={step / phases.length * 100} stops={phases} />
    <Button variant="outline" onClick={() => setStep(done ? 0 : step + 1)}>
      {done ? 'Ricomincia' : 'Fase successiva'}
    </Button>
  </>
}
