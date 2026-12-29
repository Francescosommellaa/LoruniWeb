import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { DestructiveActionModal } from '../../src/components/DestructiveActionModal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [stato, impostaStato] = useState('inizio')

  return <>
    <Button variant="outline" aria-haspopup="dialog" onClick={() => impostaStato('aperta')}>
      Nascondi cocktail
    </Button>
    <output className="sr-only">{stato === 'completata' ? 'Cocktail nascosto.' : ''}</output>
    <DestructiveActionModal surface={surface} open={stato === 'aperta'}
      title="Nascondi cocktail" verificationPhrase="Alba"
      description="Alba scomparirà dalla carta. Potrai mostrarlo di nuovo in qualsiasi momento."
      onClose={() => impostaStato('inizio')}
      onConfirm={() => impostaStato('completata')} />
  </>
}
