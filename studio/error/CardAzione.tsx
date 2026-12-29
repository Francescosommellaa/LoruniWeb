import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { Error } from '../../src/components/Error'

export function Esempio() {
  const [stato, impostaStato] = useState<'errore' | 'attesa' | 'pronto'>()
  const comando = useRef<HTMLButtonElement>(null)
  const conservaFocus = useRef(false)
  const attesa = stato === 'attesa'

  useEffect(() => {
    if (!attesa) return
    // Simula il caricamento della ricetta.
    const timer = window.setTimeout(() => {
      conservaFocus.current = comando.current === document.activeElement
      impostaStato('pronto')
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [attesa])

  useLayoutEffect(() => {
    if (stato === 'errore' || (stato === 'pronto' && conservaFocus.current)) {
      comando.current?.focus({ preventScroll: true })
    }
  }, [stato])

  return (
    <div aria-live="polite" aria-atomic="true">
      {stato === 'pronto' ? (
        <div className="material-base" style={{
          display: 'grid', justifyItems: 'center', textAlign: 'center',
          gridTemplateColumns: 'minmax(0, 1fr)', overflowWrap: 'anywhere',
          padding: 'var(--dimensions-spacing-32) min(8%, var(--dimensions-spacing-24))',
          gap: 'var(--dimensions-spacing-8)',
        }}>
          <CircleCheck aria-hidden="true" style={{
            width: 'var(--dimensions-icon-xl)', height: 'var(--dimensions-icon-xl)',
            marginBlock: 'var(--dimensions-spacing-8) var(--dimensions-spacing-16)',
          }} />
          <h3 className="type-ui-heading-m" style={{ margin: 0 }}>Luna</h3>
          <p className="type-ui-body-s" style={{ margin: '0 0 var(--dimensions-spacing-12)', textWrap: 'balance' }}>
            Gin, salvia fresca, succo di limone e soda.
          </p>
          <Button ref={comando} variant="outline" onClick={() => impostaStato('errore')}>
            Mostra errore
          </Button>
        </div>
      ) : (
        <Error variant="card" heading="h3" title="Ricetta non caricata"
          description="Riprova per vedere gli ingredienti di Luna.">
          <Button ref={comando} loading={attesa}
            onClick={() => impostaStato('attesa')}>Riprova</Button>
        </Error>
      )}
    </div>
  )
}
