import { useId, useLayoutEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { ActionButton } from './ActionButton'
import { Button } from './Button'
import { IconCircle } from './IconCircle'
import '../styles/materials.css'
import './Toast.css'

const icons = { success: CircleCheck, warning: TriangleAlert, error: CircleAlert }

export type ToastProps = {
  trigger: (show: () => void, dismiss: () => void) => ReactNode
  children: ReactNode
  variant?: keyof typeof icons
  action?: { label: string, onClick: (update: (message: ReactNode) => void) => void }
}

type Notice = Omit<ToastProps, 'trigger'> & {
  id: number
  source: string
  opener: Element | null
  leaving?: boolean
}

type Update = Dispatch<SetStateAction<Notice[]>>

// The first trigger hosts the native scrolling surface. A dialog has its own focus boundary.
const stacks = new WeakMap<HTMLElement, Update>()
let sequence = 0

function scope(node: HTMLElement) {
  return node.closest('dialog') ?? document.body
}

function dismiss(update: Update, notice: Notice) {
  update(cards => cards.map(card => card.id === notice.id ? { ...card, leaving: true } : card))
}

function Card({ notice, depth, update }: { notice: Notice, depth: number, update: Update }) {
  const slot = useRef<HTMLDivElement>(null)
  const { id, children, variant, action, leaving, opener, source } = notice

  useLayoutEffect(() => {
    const stack = slot.current!.parentElement!
    if (stack.firstElementChild === slot.current) stack.scrollTop = 0
  }, [])

  useLayoutEffect(() => {
    const node = slot.current!
    if (!leaving) {
      const live = document.getElementById(source)
      if (!live) return
      const text = document.createTextNode(node.querySelector<HTMLElement>('.toast-content')!.innerText)
      live.replaceChildren(text)
      return () => text.remove()
    }

    // Removal follows the visual exit, including a switch to reduced motion mid-flight.
    const remove = () => update(cards => cards.filter(card => card.id !== id))
    const exit = node.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
    if (!exit) return remove()
    exit.addEventListener('finish', remove)
    exit.addEventListener('cancel', remove)
    return () => {
      exit.removeEventListener('finish', remove)
      exit.removeEventListener('cancel', remove)
    }
  }, [children, id, leaving, source, update])

  function restoreFocus() {
    if (slot.current?.contains(document.activeElement) && opener instanceof HTMLElement) {
      opener.focus({ preventScroll: true })
    }
  }

  function close() {
    restoreFocus()
    dismiss(update, notice)
  }

  function act() {
    if (!action) return
    restoreFocus()
    let changed = false
    action.onClick(message => {
      changed = true
      update(cards => cards.map(card => card.id === id ? { ...card, children: message, action: undefined } : card))
    })
    if (!changed) dismiss(update, notice)
  }

  return <div ref={slot} className="toast-slot" data-leaving={leaving} data-behind={depth > 0 || undefined}
    style={{ zIndex: id, marginInline: `calc(${Math.min(depth, 3)} * var(--step))` }}>
    <div className="toast-body">
      <div className="toast-card material-menu" inert={leaving} data-variant={variant}>
        {variant && <span className="toast-icon">
          <IconCircle icon={icons[variant]} variant={variant} size="small" />
        </span>}
        <div className="toast-content">
          <div id={source + '-' + id} className="toast-message">{children}</div>
          {action && <Button size="small" variant="outline" onClick={act}>{action.label}</Button>}
        </div>
        <ActionButton action="close" size="small" variant="ghost" aria-label="Chiudi notifica"
          aria-describedby={source + '-' + id} onClose={close} />
      </div>
    </div>
  </div>
}

export function Toast({ trigger, children, variant, action }: ToastProps) {
  const panel = useRef<HTMLDivElement>(null)
  const source = useId()
  const [cards, setCards] = useState<Notice[]>([])

  function show() {
    const owner = scope(document.getElementById(source)!)
    const update = stacks.get(owner) ?? setCards
    stacks.set(owner, update)
    const notice = { id: ++sequence, opener: document.activeElement, source, children, variant, action }
    update(current => [notice, ...current])
  }

  function dismissLast() {
    stacks.get(scope(document.getElementById(source)!))?.(current => {
      const last = current.find(card => card.source === source && !card.leaving)
      return current.map(card => card === last ? { ...card, leaving: true } : card)
    })
  }

  const latest = cards.find(card => !card.leaving)
  useLayoutEffect(() => {
    const node = panel.current!
    const owner = scope(node)
    if (!cards.length) {
      if (node.matches(':popover-open')) node.hidePopover()
      if (stacks.get(owner) === setCards) stacks.delete(owner)
      return
    }

    if (!node.matches(':popover-open')) node.showPopover()
    function escape(event: KeyboardEvent) {
      if (!latest || event.key !== 'Escape' || event.repeat || event.defaultPrevented || event.isComposing ||
        document.querySelector(':modal, :popover-open:not(.loruni-toast, .loruni-tooltip)')) return
      event.preventDefault()
      const focused = node.querySelector<HTMLButtonElement>('.toast-card:focus-within .action-close')
      if (focused) focused.click()
      else dismiss(setCards, latest)
    }
    function reset(event: ToggleEvent) {
      if (event.newState === 'closed') setCards([])
    }
    node.addEventListener('beforetoggle', reset)
    document.addEventListener('keydown', escape)
    return () => {
      node.removeEventListener('beforetoggle', reset)
      document.removeEventListener('keydown', escape)
    }
  }, [cards, latest])

  useLayoutEffect(() => {
    const owner = scope(panel.current!)
    return () => {
      if (stacks.get(owner) === setCards) stacks.delete(owner)
    }
  }, [])

  let depth = 0
  const items = []
  for (const card of cards) {
    items.push(<Card key={card.id} notice={card} depth={depth} update={setCards} />)
    if (!card.leaving) depth++
  }
  return <>
    {trigger(show, dismissLast)}
    <span id={source} className="toast-announcement" role="status" aria-live="polite" aria-atomic="true" />
    <div ref={panel} popover="manual" className="loruni-toast" data-variant={latest?.variant}
      role="region" aria-label="Notifiche">
      {items}
    </div>
  </>
}
