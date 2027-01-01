import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { Misura } from '../../src/components/Misura'
import { ProgressBar } from '../../src/components/ProgressBar'

export function Avanzamento({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [advanced, setAdvanced] = useState(false)
  const value = advanced ? 75 : 25
  return <>
    <div className="motion-values">
      <ProgressBar label="Preparazione" value={value} surface={surface} />
      <Misura variant="pie" size={40} value={value} />
    </div>
    <Button variant="outline" onClick={() => setAdvanced(v => !v)}
      {...advanced ? { prefixIcon: <ArrowLeft /> } : { suffixIcon: <ArrowRight /> }}>
      {advanced ? 'Indietro' : 'Avanza'}
    </Button>
  </>
}
