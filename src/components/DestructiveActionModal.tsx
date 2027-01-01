import { useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TriangleAlert } from 'lucide-react'
import { Button } from './Button'
import { Brace } from './Brace'
import { showModalWithScrollLock } from './dialog-scroll'
import { DestructiveConfirmationInput } from './DestructiveConfirmationInput'
import '../styles/materials.css'
import './DestructiveActionModal.css'

const missingPhrase = 'Scrivi il testo indicato.'

export type DestructiveActionModalProps = {
  open: boolean
  /** Verb and object, also used on the confirm button. */
  title: string
  description: string
  verificationPhrase: string
  irreversibleDescription?: string
  cancelLabel?: string
  surface?: 'light' | 'dark'
  loading?: boolean
  /** A message safe to display, without internal error details. */
  error?: string
  onClose: () => void
  onConfirm: () => void
}

export function DestructiveActionModal({
  open, title, description, verificationPhrase, irreversibleDescription,
  cancelLabel = 'Annulla', surface = 'light', loading = false, error, onClose, onConfirm,
}: DestructiveActionModalProps) {
  const id = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const [entry, setEntry] = useState<{ title: string, phrase: string, value: string }>()
  // A new action must never inherit a previous confirmation.
  if (entry && (!open || title !== entry.title || verificationPhrase !== entry.phrase)) setEntry(undefined)
  const matches = verificationPhrase.trim().length > 0 && entry?.value === verificationPhrase

  useLayoutEffect(() => {
    if (!open) return
    const dialog = panel.current!
    showModalWithScrollLock(dialog, field.current)
    return () => dialog.close()
  }, [open, title, verificationPhrase])

  useLayoutEffect(() => {
    if (open && error && !loading) field.current?.focus()
  }, [open, error, loading])

  function dismiss() {
    if (open && !loading) onClose()
  }

  return createPortal(
    <dialog ref={panel} className="destructive-action-modal motion-panel motion-backdrop material-modal" data-surface={surface}
      aria-labelledby={id + '-title'}
      aria-describedby={id + '-description' + (irreversibleDescription ? ' ' + id + '-warning' : '')}
      onCancel={event => { event.preventDefault(); dismiss() }}
      onKeyDown={event => event.stopPropagation()}
      onClick={event => {
        event.stopPropagation()
        if (event.target === event.currentTarget) dismiss()
      }}>
      <Brace direct nativeFocus className="destructive-scroll" surface={surface} label={title}>
        <form method="dialog" onSubmit={event => {
          event.preventDefault()
          event.stopPropagation()
          if (open && matches && !loading && field.current?.value === verificationPhrase) onConfirm()
        }}>
          <div className="destructive-body">
            <div>
              <h2 id={id + '-title'}>{title}</h2>
              <p id={id + '-description'}>{description}</p>
            </div>
            <DestructiveConfirmationInput ref={field} surface={surface} verificationPhrase={verificationPhrase}
              value={entry?.value ?? ''} readOnly={loading} reserveError={missingPhrase}
              error={entry?.value === '' ? missingPhrase : error}
              onChange={event => setEntry({ title, phrase: verificationPhrase, value: event.currentTarget.value })} />
            <div className="destructive-actions">
              <Button variant="secondary" disabled={loading} onClick={dismiss}>{cancelLabel}</Button>
              <Button type="submit" variant="primary" disabled={!matches && !loading} loading={loading}>{title}</Button>
            </div>
          </div>
          {irreversibleDescription && <p className="destructive-warning" id={id + '-warning'}>
            <TriangleAlert aria-hidden="true" />{irreversibleDescription}
          </p>}
        </form>
      </Brace>
    </dialog>,
    document.body,
  )
}
