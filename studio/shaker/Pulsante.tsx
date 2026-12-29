import { useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'

export function Esempio() {
  const [stato, impostaStato] = useState<'pronto' | 'attesa' | 'fine'>('pronto')
  const attesa = stato === 'attesa'

  useEffect(() => {
    if (!attesa) return
    // Simula un aggiornamento locale della carta.
    const timer = window.setTimeout(() => impostaStato('fine'), 1800)
    return () => window.clearTimeout(timer)
  }, [attesa])

  return (
    <>
      <Button loading={attesa} showLabelWhileLoading onClick={() => impostaStato('attesa')}>
        Aggiorna carta
      </Button>
      <output style={{ flexBasis: '12em', minHeight: '1lh' }}>{attesa ? 'Aggiornamento in corso…' : stato === 'fine' && 'Carta aggiornata'}</output>
    </>
  )
}
