import { useEffect, useEffectEvent, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import { ArrowUp, Copy } from 'lucide-react'
import { Button, ButtonBody, type ButtonProps } from './Button'
import { prepareSelect, positionSelect } from './select-position'
import '../styles/floating-menu.css'
import './Select.css'
import './Brace.css'
import './BackToTop.css'
import './ActionButton.css'

type CopyResult = 'copied' | 'manual' | undefined
type Command = { label: string, onSelect: () => void, disabled?: boolean }
type Action =
  | { action: 'dots', items: readonly Command[] }
  | { action: 'back-to-top', atBottom?: boolean, background?: 'light' | 'dark', onReturn: () => void, className?: string }
  | { action: 'copy', text: string, onCopyResult?: (result: CopyResult) => void }
  | { action: 'menu', 'aria-controls': string, expanded: boolean, onExpandedChange: (open: boolean) => void }
  | { action: 'left' | 'right', 'aria-controls': string, step?: number, onStep?: (direction: -1 | 1) => void }
  | { action: 'left' | 'right', 'aria-controls': string, page: number, onPageChange: (page: number) => void }

export type ActionButtonProps = Action & Pick<ButtonProps,
  'variant' | 'size' | 'rounded' | 'disabled' | 'loading' | 'ref' | 'aria-disabled' | 'aria-describedby'> & {
  'aria-label': string
}

function Glyph({ action }: { action: Action['action'] }) {
  if (action === 'back-to-top') return <ArrowUp />
  if (action === 'copy') return <Copy />
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {action === 'dots' ? <>
      <path d="M4 12h16" />
      <path d="M4 12h16" />
      <path d="M4 12h16" />
    </> : action === 'menu' ? <>
      <path d="M3 6h18" />
      <path d="M3 12h18" />
      <path d="M3 18h18" />
    </> : <>
      <path d="M4 12h15" />
      <path d="m12 5 7 7-7 7" />
    </>}
  </svg>
}

// Keep the outgoing check or shaker until the actual transition ends, including cancellation.
function Feedback({ icon }: { icon?: ReactElement }) {
  const [last, setLast] = useState(icon)
  const node = useRef<HTMLSpanElement>(null)
  if (icon && icon.type !== last?.type) setLast(icon)
  useLayoutEffect(() => {
    if (icon || !last) return
    const fade = node.current?.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
    if (!fade) return setLast(undefined)
    const finish = () => setLast(undefined)
    fade.addEventListener('finish', finish)
    fade.addEventListener('cancel', finish)
    return () => {
      fade.removeEventListener('finish', finish)
      fade.removeEventListener('cancel', finish)
    }
  }, [icon, last])
  return last && <span ref={node} className="action-feedback" data-leaving={!icon || undefined}>{last}</span>
}

export function ActionButton(props: ActionButtonProps) {
  if (!props['aria-label'].trim()) throw Error('ActionButton richiede un nome accessibile')
  return props.action === 'dots' ? <DotsMenu {...props} /> : <ActionControl {...props} />
}

function DotsMenu({ items, ref, action, ...common }: Extract<ActionButtonProps, { action: 'dots' }>) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const fromEnd = useRef(false)
  const blocked = common.disabled || common.loading || String(common['aria-disabled']) === 'true'
  useImperativeHandle(ref, () => trigger.current!, [])
  useLayoutEffect(() => {
    if (!open) return
    const menu = popup.current!
    if (blocked) return menu.hidePopover()
    return positionSelect(trigger.current!, menu)
  }, [open, blocked])

  function focusItem(menu: HTMLDivElement) {
    const available = menu.querySelectorAll('button:enabled')
    const first = available[fromEnd.current ? available.length - 1 : 0]
    if (first instanceof HTMLElement) first.focus({ preventScroll: true })
    fromEnd.current = false
  }

  function close() {
    popup.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  return <>
    <ButtonBody input={{ ...common, ref: trigger, className: 'action-button action-dots',
      iconPosition: 'only', icon: <Glyph action={action} />,
      popoverTarget: id, 'aria-expanded': open, 'aria-controls': id,
      onBlur: event => {
        if (event.relatedTarget && !popup.current?.contains(event.relatedTarget)) popup.current?.hidePopover()
      },
      onKeyDown: event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        fromEnd.current = event.key === 'ArrowUp'
        if (open) focusItem(popup.current!)
        else event.currentTarget.click()
      },
    }} feedback={icon => <Feedback icon={icon} />} />
    <div id={id} ref={popup} role="group" aria-label={common['aria-label']} popover="auto"
      className="select-menu floating-menu brace action-popup" data-surface="light"
      inert={!open} aria-hidden={!open}
      onBeforeToggle={event => {
        const opening = event.newState === 'open'
        if (opening) prepareSelect(trigger.current!, event.currentTarget)
        setOpen(opening)
      }}
      onToggle={event => {
        if (event.newState === 'open') focusItem(event.currentTarget)
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (next && next !== trigger.current && !event.currentTarget.contains(next)) event.currentTarget.hidePopover()
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault()
          close()
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault()
          const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'))
          const index = options.findIndex(item => item === document.activeElement)
          const step = event.key === 'ArrowUp' ? -1 : 1
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
            : (index + step + options.length) % options.length
          options[next]?.focus()
        }
      }}>
      <div className="select-items action-options">
        {items.map(item => <Button key={item.label} variant="ghost" size="large" fullWidth disabled={item.disabled}
          onClick={() => {
            close()
            item.onSelect()
          }}>{item.label}</Button>)}
      </div>
    </div>
  </>
}

// Opposite arrows can interrupt the same rail. Only the latest destination
// should finish when reduced motion changes mid-scroll.
const activeScrolls = new WeakMap<HTMLElement, AbortController>()

function scrollToStep(area: HTMLElement, left: number) {
  activeScrolls.get(area)?.abort()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const finish = () => area.scrollTo({ left, behavior: 'instant' })
  if (motion.matches) {
    finish()
    return null
  }
  const controller = new AbortController()
  activeScrolls.set(area, controller)
  const stop = () => controller.abort()
  const options = { signal: controller.signal, once: true }
  for (const event of ['scrollend', 'wheel', 'pointerdown', 'keydown']) area.addEventListener(event, stop, options)
  motion.addEventListener('change', finish, options)
  area.scrollTo({ left, behavior: 'smooth' })
  return controller
}

function ActionControl(props: Exclude<ActionButtonProps, { action: 'dots' }>) {
  const { action, size, variant, rounded, loading, disabled, ref, 'aria-label': label } = props
  const [result, setResult] = useState<CopyResult>()
  const pending = useRef(false)
  const scroll = useRef<AbortController | null>(null)
  useEffect(() => () => scroll.current?.abort(), [])
  const notify = action === 'copy' ? props.onCopyResult : undefined
  const reset = useEffectEvent(() => notify?.(undefined))
  const expanded = 'expanded' in props ? props.expanded : undefined
  const controls = 'aria-controls' in props ? props['aria-controls'] : undefined
  const confirmed = action === 'copy' && result === 'copied'
  const top = props.action === 'back-to-top' ? props : undefined

  useEffect(() => {
    if (!result) return
    const timer = window.setTimeout(() => {
      setResult(undefined)
      reset()
    }, confirmed ? 900 : 5000)
    return () => window.clearTimeout(timer)
  }, [result, confirmed])

  async function activate() {
    if (props.action === 'back-to-top') return props.onReturn()
    if (props.action === 'copy') {
      if (pending.current) return
      pending.current = true
      let outcome: CopyResult
      try {
        await navigator.clipboard.writeText(props.text)
        outcome = 'copied'
      } catch {
        outcome = 'manual'
      } finally {
        pending.current = false
      }
      setResult(outcome)
      props.onCopyResult?.(outcome)
    } else if ('expanded' in props) {
      props.onExpandedChange(!props.expanded)
    } else {
      const direction = props.action === 'left' ? -1 : 1
      if ('onStep' in props && props.onStep) return props.onStep(direction)
      const area = document.getElementById(props['aria-controls'])
      if (!area) return
      const left = 'page' in props ? (props.page + direction) * area.clientWidth
        : area.scrollLeft + direction * (props.step ?? area.clientWidth)
      if ('page' in props) props.onPageChange(props.page + direction)
      scroll.current = scrollToStep(area, left)
    }
  }

  return <>
    <ButtonBody input={{
      className: top ? ['action-button back-to-top', top.className].filter(Boolean).join(' ') : 'action-button action-' + action,
      ...(top && { 'data-bottom': top.atBottom !== false || undefined }),
      icon: <Glyph action={action} />, iconPosition: 'only',
      'aria-label': label, 'aria-controls': controls, 'aria-expanded': expanded,
      'aria-disabled': props['aria-disabled'], 'aria-describedby': props['aria-describedby'],
      size: size ?? (top ? 'large' : 'medium'),
      variant: variant ?? (top?.background === 'dark' ? 'secondary' : 'primary'),
      ref, rounded, disabled, loading, confirmed, onClick: activate,
    }} feedback={icon => <Feedback icon={icon} />} />
    {action === 'copy' && !notify && <span role="status" className={result === 'manual' ? undefined : 'action-status'}>
      {result === 'manual' ? 'Copia manualmente il testo.' : confirmed ? 'Testo copiato' : ''}
    </span>}
  </>
}
