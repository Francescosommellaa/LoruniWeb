import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'
import { ActionButton } from './ActionButton'
import { Separatore } from './Separatore'
import '../styles/materials.css'
import './Foglio.css'

type FoglioProps = {
  trigger: string
  title: string
  side?: 'right' | 'left' | 'bottom'
  variant?: 'inset' | 'edge'
  children: ReactNode
}

export function Foglio({ trigger, title, side = 'right', variant = 'inset', children }: FoglioProps) {
  const id = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  function close() {
    setOpen(false)
    panel.current!.close()
    opener.current!.focus()
  }

  useLayoutEffect(() => {
    if (!open) return
    const dialog = panel.current!
    const narrow = matchMedia('(width < 48rem)')
    function show() {
      if (dialog.open) dialog.close()
      if (narrow.matches) dialog.showModal()
      else dialog.show()
    }
    function escape(event: KeyboardEvent) {
      // A modal above this sheet (e.g. search) owns its own Escape.
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing &&
        dialog.open && !document.querySelector(':modal')) {
        event.preventDefault()
        close()
      }
    }
    show()
    narrow.addEventListener('change', show)
    document.addEventListener('keydown', escape)
    return () => {
      narrow.removeEventListener('change', show)
      document.removeEventListener('keydown', escape)
      dialog.close()
    }
  }, [open])

  return <>
    <Button ref={opener} aria-haspopup="dialog" aria-controls={id} aria-expanded={open}
      onClick={() => {
        if (open) return close()
        document.querySelector<HTMLDialogElement>('dialog.loruni-foglio[open]')?.close()
        setOpen(true)
      }}>{trigger}</Button>
    {createPortal(
      <dialog ref={panel} id={id} aria-labelledby={id + '-title'}
        className="loruni-foglio material-modal" data-side={side} data-variant={variant}
        onCancel={event => { event.preventDefault(); close() }}
        onClose={event => { if (!event.currentTarget.open) setOpen(false) }}>
        <div className="foglio-heading">
          <h2 id={id + '-title'}>{title}</h2>
          <ActionButton action="close" variant="ghost" aria-label="Chiudi" onClose={close} />
        </div>
        <Separatore />
        <div className="foglio-body">{children}</div>
      </dialog>, document.body,
    )}
  </>
}
