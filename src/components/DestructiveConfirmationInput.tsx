import type { ChangeEventHandler } from 'react'
import { Input, type InputProps } from './Input'
import './DestructiveConfirmationInput.css'

export type DestructiveConfirmationInputProps = Pick<InputProps,
  'id' | 'name' | 'ref' | 'surface' | 'readOnly' | 'disabled' | 'onBlur' | 'aria-describedby'
> & {
  verificationPhrase: string
  verificationLabel?: string
  value: string
  onChange?: ChangeEventHandler<HTMLInputElement>
  error?: string
  reserveError?: string
}

export function DestructiveConfirmationInput({
  verificationPhrase, verificationLabel, value, onChange, error, reserveError,
  id, name, ref, surface, readOnly, disabled, onBlur, 'aria-describedby': describedBy,
}: DestructiveConfirmationInputProps) {
  const subject = verificationLabel ? ' ' + verificationLabel : ''
  const label = 'Per confermare, scrivi' + subject + ' «' + verificationPhrase + '»'

  return <div translate="no" className="destructive-confirmation-input notranslate">
    <Input {...{ id, name, ref, surface, readOnly, disabled, label, value, onChange, onBlur }}
      placeholder={verificationPhrase} aria-describedby={describedBy}
      autoComplete="off" autoCapitalize="none" autoCorrect="off"
      spellCheck={false} lang="zxx" dir="ltr"
      onKeyDown={event => {
        if (event.key === 'Enter' && (event.repeat || event.nativeEvent.isComposing)) event.preventDefault()
      }}
      validation={error ? { state: 'error', message: error }
        : reserveError ? { state: 'neutral', reserve: reserveError } : undefined} />
  </div>
}
