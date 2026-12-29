import { useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { DestructiveConfirmationInput } from '../../src/components/DestructiveConfirmationInput'

const ricetta = 'Luna-07'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const campo = useRef<HTMLInputElement>(null)
  const [nome, impostaNome] = useState('')
  const [eliminata, impostaEliminata] = useState(false)

  return <form onSubmit={event => {
    event.preventDefault()
    if (nome !== ricetta || campo.current?.value !== ricetta) return
    impostaEliminata(true)
    impostaNome('')
    campo.current.focus()
  }}>
    <DestructiveConfirmationInput ref={campo} surface={surface}
      verificationLabel="il nome della ricetta" verificationPhrase={ricetta}
      value={nome} onChange={event => {
        impostaNome(event.currentTarget.value)
        impostaEliminata(false)
      }} />
    <div>
      <Button type="submit" variant="primary" confirmed={eliminata} disabled={!eliminata && nome !== ricetta}>Elimina ricetta</Button>
      <output className="sr-only">{eliminata ? 'Ricetta eliminata.' : ''}</output>
    </div>
  </form>
}
