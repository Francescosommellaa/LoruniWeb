import { useRef, useState } from 'react'
import type { FieldValidation } from '../../src/components/Field'
import { Textarea } from '../../src/components/Textarea'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const edited = useRef(false)
  const [validation, setValidation] = useState<FieldValidation>({ state: 'neutral' })
  return <Textarea surface={surface} label="Messaggio" placeholder="Descrivi il tuo cocktail ideale"
    required minLength={10} maxLength={500} showCount spellCheck
    helperText="Scrivi almeno 10 caratteri." validation={validation}
    onChange={() => {
      edited.current = true
      setValidation({ state: 'neutral' })
    }}
    onBlur={event => {
      if (!edited.current) return
      const { valid, valueMissing } = event.currentTarget.validity
      setValidation(valid ? { state: 'success', message: 'Lunghezza corretta.' }
        : { state: 'error', message: valueMissing ? 'Inserisci un messaggio.' : 'Completa il messaggio fino a 10 caratteri.' })
    }} />
}
