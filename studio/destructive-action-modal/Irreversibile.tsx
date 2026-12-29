import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { DestructiveActionModal } from '../../src/components/DestructiveActionModal'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [stato, impostaStato] = useState('inizio')

  return <>
    <Button variant="outline" aria-haspopup="dialog" onClick={() => impostaStato('aperta')}>
      Elimina ricetta
    </Button>
    <output className="sr-only">{stato === 'completata' ? 'Ricetta eliminata.' : ''}</output>
    <DestructiveActionModal surface={surface} open={stato === 'aperta'}
      title="Elimina ricetta" verificationPhrase="Luna"
      description="La ricetta di Luna e le sue varianti verranno eliminate."
      irreversibleDescription="Non potrai recuperare la ricetta di Luna."
      onClose={() => impostaStato('inizio')}
      onConfirm={() => impostaStato('completata')} />
  </>
}
