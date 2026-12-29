import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ActionButton } from './ActionButton'
import { Brace } from './Brace'
import { Button } from './Button'
import { Separatore } from './Separatore'
import '../styles/materials.css'
import './Modal.css'

export type ModalProps = {
  trigger: string
  title: string
  children: ReactNode
  actions: (close: () => void) => ReactNode
  initialFocus?: RefObject<HTMLElement | null>
  onOpen?: () => void
  inset?: boolean
  surface?: 'light' | 'dark'
}

// The native dialog makes the page inert. Wrap Tab at the two ends of the dialog
// so moving past the last action doesn't take focus into the browser toolbar.
function wrapFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex], [contenteditable]')]
    .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
      el.checkVisibility({ visibilityProperty: true }))
  const first = items[0]
  const last = items.at(-1)
  if (event.shiftKey ? event.target === first || event.target === event.currentTarget.querySelector('h2')
    : event.target === last) {
    event.preventDefault()
    const next = event.shiftKey ? last : first
    next?.focus()
  }
}

// A late compositor frame must not be discarded by display:none or top-layer removal.
// Keep native close/focus synchronous and release only the two discrete transitions.
function completeExit(dialog: HTMLDialogElement) {
  const transitions = dialog.getAnimations().filter(a => a instanceof CSSTransition)
  const visual = transitions.filter(a => a.transitionProperty === 'opacity' || a.transitionProperty === 'transform')
  // Finishing display first would also cancel a pending overlay transition.
  const removal = transitions.filter(a => a.transitionProperty === 'overlay')
  const display = transitions.find(a => a.transitionProperty === 'display')
  if (display) removal.push(display)
  if (!visual.length || !removal.length) return

  for (const animation of removal) animation.pause()
  function release() {
    if (dialog.open || visual.some(a => a.playState === 'running' || a.playState === 'paused')) return
    for (const animation of removal) {
      if (animation.playState === 'paused') animation.finish()
    }
  }
  for (const animation of visual) {
    animation.addEventListener('finish', release, { once: true })
    animation.addEventListener('cancel', release, { once: true })
  }
}

export function Modal({ trigger, title, children, actions, initialFocus, onOpen, inset, surface = 'light' }: ModalProps) {
  const id = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const backdrop = useRef(false)
  const [visible, setVisible] = useState(false)

  useLayoutEffect(() => {
    const view = window.visualViewport
    if (!visible || !view) return
    const dialog = panel.current!
    // A soft keyboard can shrink just the visual viewport, leaving dvh unchanged.
    const fit = () => {
      const zoomed = view.scale !== 1
      dialog.style.setProperty('--modal-top', zoomed ? '0px' : view.offsetTop + 'px')
      dialog.style.setProperty('--modal-height', zoomed ? '100dvh' : view.height + 'px')
      const field = document.activeElement
      if (!zoomed && field instanceof HTMLElement && body.current?.contains(field)) {
        field.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
    fit()
    view.addEventListener('resize', fit)
    view.addEventListener('scroll', fit)
    return () => {
      view.removeEventListener('resize', fit)
      view.removeEventListener('scroll', fit)
    }
  }, [visible])

  function open() {
    const dialog = panel.current!
    if (dialog.open) return
    onOpen?.()
    dialog.style.removeProperty('--modal-top')
    dialog.style.removeProperty('--modal-height')
    dialog.toggleAttribute('data-page-scrollbar', document.documentElement.clientWidth < window.innerWidth)
    opener.current!.focus({ preventScroll: true })
    const target = initialFocus?.current ?? heading.current!
    // Let showModal focus the requested element directly, without a stop on Chiudi.
    const previous = target.autofocus
    target.setAttribute('autofocus', '')
    dialog.showModal()
    if (!previous) target.removeAttribute('autofocus')
    body.current!.scrollTop = 0
  }

  function close() {
    const dialog = panel.current!
    if (!dialog.open) return
    for (const popup of dialog.querySelectorAll<HTMLElement>(':popover-open')) popup.hidePopover()
    dialog.close()
    completeExit(dialog)
    opener.current!.focus({ preventScroll: true })
  }

  return <>
    <Button ref={opener} aria-haspopup="dialog" aria-controls={id} onClick={open}>{trigger}</Button>
    {createPortal(
      <dialog ref={panel} id={id} aria-labelledby={id + '-title'} className="loruni-modal material-modal brace" data-surface={surface}
        onToggle={event => setVisible(event.currentTarget.open)}
        onKeyDown={wrapFocus}
        onCancel={event => { event.preventDefault(); close() }}
        onPointerDown={event => { backdrop.current = event.target === event.currentTarget }}
        onClick={event => {
          if (backdrop.current && event.target === event.currentTarget) close()
          backdrop.current = false
        }}>
        <div className="modal-heading">
          <h2 id={id + '-title'} ref={heading} tabIndex={-1}>{title}</h2>
          <ActionButton action="close" variant="ghost" aria-label="Chiudi" onClose={close} />
        </div>
        <Brace ref={body} className="modal-body" label={title} surface={surface}>
          {inset ? <div className="modal-inset material-base">{children}</div> : children}
        </Brace>
        <Separatore />
        <ModalActions actions={actions} close={close} />
      </dialog>, document.body,
    )}
  </>
}

function ModalActions({ actions, close }: Pick<ModalProps, 'actions'> & { close: () => void }) {
  return <div className="modal-actions">{actions(close)}</div>
}
