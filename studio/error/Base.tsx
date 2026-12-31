import { useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'
import { Error } from '../../src/components/Error'

export function Esempio() {
  const [stato, impostaStato] = useState<'errore' | 'attesa' | 'pronto'>('errore')
  const attesa = stato === 'attesa'
  const pronto = stato === 'pronto'

  useEffect(() => {
    if (!attesa) return
    // Simula il caricamento della carta.
    const timer = window.setTimeout(() => impostaStato('pronto'), 1500)
    return () => window.clearTimeout(timer)
  }, [attesa])

  return (
    <div style={{ display: 'grid', gap: 'var(--dimensions-spacing-12)', justifyItems: 'start' }}>
      <div aria-live="polite" aria-atomic="true">
        {pronto ? 'Luna · Gin, salvia e soda' :
          attesa ? 'Caricamento della carta…' :
          <Error>Carta non caricata.</Error>}
      </div>
      <Button variant="outline" loading={attesa} showLabelWhileLoading
        onClick={() => impostaStato(pronto ? 'errore' : 'attesa')}>
        {pronto ? 'Mostra errore' : 'Riprova'}
      </Button>
    </div>
  )
}
