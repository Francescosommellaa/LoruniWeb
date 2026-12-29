import { useEffect, useState } from 'react'
import { Button } from '../../src/components/Button'
import { DestructiveActionModal } from '../../src/components/DestructiveActionModal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [stato, impostaStato] = useState('inizio')

  useEffect(() => {
    if (stato !== 'attesa') return
    const timer = window.setTimeout(() => impostaStato('completata'), 2400)
    return () => window.clearTimeout(timer)
  }, [stato])

  return <>
    <Button variant="outline" aria-haspopup="dialog" onClick={() => impostaStato('aperta')}>
      Elimina categoria
    </Button>
    <output className="sr-only">{stato === 'completata' ? 'Categoria eliminata.' : ''}</output>
    <DestructiveActionModal surface={surface} open={stato === 'aperta' || stato === 'attesa'}
      title="Elimina categoria" verificationPhrase="Classici"
      description="I cocktail della categoria Classici resteranno nella carta, senza categoria."
      irreversibleDescription="Non potrai ripristinare la categoria Classici."
      loading={stato === 'attesa'}
      onClose={() => impostaStato('inizio')}
      onConfirm={() => impostaStato('attesa')} />
  </>
}
