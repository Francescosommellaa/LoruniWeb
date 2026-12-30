import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
  preserve?: boolean
  duration?: number
  action?: { label: string, onClick: () => void }
}

function autoDismiss(node: HTMLElement, duration: number, close: () => void) {
  let timer: number | undefined
  let remaining = duration
  let start = 0

  function update() {
    const paused = document.hidden || node.matches(':focus-within') ||
      (matchMedia('(hover: hover)').matches && node.matches(':hover'))
    if (paused && timer !== undefined) {
      window.clearTimeout(timer)
      timer = undefined
      remaining -= performance.now() - start
    } else if (!paused && timer === undefined) {
      start = performance.now()
      timer = window.setTimeout(close, remaining)
    }
  }

  const events = ['pointerenter', 'pointerleave', 'focusin', 'focusout']
  for (const event of events) node.addEventListener(event, update)
  document.addEventListener('visibilitychange', update)
  update()
  return () => {
    window.clearTimeout(timer)
    for (const event of events) node.removeEventListener(event, update)
    document.removeEventListener('visibilitychange', update)
  }
}

export function Toast({ trigger, children, variant, preserve, duration = 5000, action }: ToastProps) {
  const panel = useRef<HTMLDivElement>(null)
  const announcement = useRef<HTMLSpanElement>(null)
  const [notice, setNotice] = useState<{ opener: Element | null } | null>(null)

  function show() {
    setNotice({ opener: document.activeElement })
  }

  const close = useCallback(() => {
    if (panel.current?.contains(document.activeElement) && notice?.opener instanceof HTMLElement) {
      notice.opener.focus({ preventScroll: true })
    }
    setNotice(null)
  }, [notice])

  useLayoutEffect(() => {
    const node = panel.current!
    if (!notice) {
      if (node.matches(':popover-open')) node.hidePopover()
      return
    }

    // Only the most recent outcome occupies the floating surface.
    const previous = document.querySelector<HTMLElement>('.loruni-toast:popover-open')
    if (previous && previous !== node) previous.hidePopover()
    if (!node.matches(':popover-open')) node.showPopover()

    const status = announcement.current!
    status.textContent = node.querySelector<HTMLElement>('.toast-content')!.innerText
    const cancelTimer = preserve ? undefined : autoDismiss(node, duration, close)
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing &&
        !document.querySelector(':modal, :popover-open:not(.loruni-toast)')) {
        event.preventDefault()
        close()
      }
    }
    function reset(event: ToggleEvent) {
      if (event.newState === 'closed') close()
    }
    node.addEventListener('beforetoggle', reset)
    document.addEventListener('keydown', escape)
    return () => {
      cancelTimer?.()
      status.textContent = ''
      node.removeEventListener('beforetoggle', reset)
      document.removeEventListener('keydown', escape)
    }
  }, [notice, duration, preserve, close])

  return <>
    {trigger(show, () => setNotice(null))}
    <span ref={announcement} className="toast-announcement" role="status" aria-live="polite" aria-atomic="true" />
    <div ref={panel} popover="manual" className="loruni-toast material-menu" data-variant={variant}>
      {variant && <span className="toast-icon">
        <IconCircle icon={icons[variant]} variant={variant} size="small" />
      </span>}
      <div className="toast-content">
        <div className="toast-message">{children}</div>
        {action && <Button size="small" variant="outline" onClick={() => {
          close()
          action.onClick()
        }}>{action.label}</Button>}
      </div>
      <ActionButton action="close" size="small" variant="ghost" aria-label="Chiudi notifica" onClose={close} />
    </div>
  </>
}
