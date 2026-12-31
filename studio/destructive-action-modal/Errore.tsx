import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { DestructiveActionModal } from '../../src/components/DestructiveActionModal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [stato, impostaStato] = useState('inizio')

  return <>
    <Button variant="outline" aria-haspopup="dialog" onClick={() => impostaStato('aperta')}>
      Elimina bozza
    </Button>
    <output className="sr-only">{stato === 'completata' ? 'Bozza eliminata.' : ''}</output>
    <DestructiveActionModal surface={surface} open={stato === 'aperta' || stato === 'errore'}
      title="Elimina bozza" verificationPhrase="Tramonto"
      description="Perderai le modifiche alla bozza Tramonto. La versione pubblicata resterà nella carta."
      irreversibleDescription="Non potrai recuperare la bozza Tramonto."
      error={stato === 'errore' ? 'Bozza non eliminata. Riprova.' : undefined}
      onClose={() => impostaStato('inizio')}
      onConfirm={() => impostaStato(stato === 'errore' ? 'completata' : 'errore')} />
  </>
}
