import { useEffect, useEffectEvent, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import { ArrowUp, ChevronLeft, ChevronRight, Copy, Minus, Plus } from 'lucide-react'
import { Button, ButtonBody, type ButtonProps } from './Button'
import { scrollToStep } from './action-scroll'
import { useChevron } from './use-chevron'
import { useNumberStep } from './use-number-step'
import { Chevron, type ChevronDirection } from './Chevron'
import { prepareSelect, positionSelect } from './select-position'
import '../styles/floating-menu.css'
import './Select.css'
import './Brace.css'
import './BackToTop.css'
import './ActionButton.css'

type CopyResult = 'copied' | 'manual' | undefined
type Command = { label: string, onSelect: () => void, disabled?: boolean }
type Disclosure = { 'aria-controls': string, expanded: boolean, onExpandedChange: (open: boolean) => void }
type Action =
  | { action: 'dots', items: readonly Command[] }
  | { action: 'back-to-top', atBottom?: boolean, background?: 'light' | 'dark', onReturn: () => void, className?: string }
  | { action: 'copy', text: string, onCopyResult?: (result: CopyResult) => void }
  | ({ action: 'menu' } & Disclosure)
  | { action: 'left' | 'right', 'aria-controls': string, step?: number, onStep?: (direction: -1 | 1) => void }
  | { action: 'left' | 'right', 'aria-controls': string, page: number, onPageChange: (page: number) => void }

type Common = Pick<ButtonProps, 'disabled' | 'ref'> & {
  'aria-label': string
}
type Surface = Common & Pick<ButtonProps,
  'variant' | 'size' | 'rounded' | 'loading' | 'aria-disabled' | 'aria-describedby'> & { embedded?: false }
type ChevronProps = Disclosure & { action: 'chevron', direction?: ChevronDirection } &
  (Surface | (Common & { embedded: true }))
type StepProps = ({ action: 'increment' } | { action: 'decrement' }) & {
  'aria-controls': string
  onStep: (direction: -1 | 1) => void
  repeatOnHold?: boolean
} & (Surface | (Common & { embedded: true }))
type PasswordProps = {
  action: 'password'
  'aria-controls': string
  visible: boolean
  onVisibilityChange: (visible: boolean) => void
} & (Omit<Surface, 'aria-label'> | (Pick<Common, 'ref' | 'disabled'> & { embedded: true }))
type CrossProps =
  | (Surface & { action: 'close', onClose: () => void })
  | (Surface & { action: 'remove', onRemove: () => void, onCancel?: () => void })
  | (Common & { action: 'remove', embedded: true, className: 'text-input-clear' | 'select-clear', onRemove: () => void })
type Embedded = Common & { embedded: true } & (
  | ({ action: 'dots', onKeyDown: ButtonProps['onKeyDown'] } & Disclosure)
  | { action: 'left' | 'right', 'aria-controls': string, onStep: (direction: -1 | 1) => void }
)
export type ActionButtonProps = (Action & Surface) | ChevronProps | CrossProps | PasswordProps | StepProps | Embedded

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
  if (props.action === 'password') return <PasswordAction {...props} />
  if (!props['aria-label'].trim()) throw Error('ActionButton richiede un nome accessibile')
  if (props.action === 'close' || props.action === 'remove') return <CrossAction {...props} />
  if (props.action === 'chevron') return <ChevronAction {...props} />
  if (props.action === 'increment' || props.action === 'decrement') return <StepAction {...props} />
  if (props.embedded) return <EmbeddedAction {...props} />
  return props.action === 'dots' ? <DotsMenu {...props} /> : <ActionControl {...props} />
}

function StepAction(props: StepProps) {
  const { action, ref, disabled, onStep, repeatOnHold = false } = props
  const blocked = disabled || (!props.embedded && (props.loading || String(props['aria-disabled']) === 'true'))
  const up = action === 'increment'
  const { icon: indicator, handlers } = useNumberStep(() => onStep(up ? 1 : -1), blocked, repeatOnHold)
  const control = {
    ...handlers, ref, disabled,
    className: 'action-button action-step action-' + action + (props.embedded ? ' number-step' : ' elastic-choice'),
    'aria-label': props['aria-label'], 'aria-controls': props['aria-controls'],
  }
  const Icon = up ? Plus : Minus
  const icon = <span ref={indicator} className="elastic-indicator" aria-hidden="true"><Icon /></span>
  if (props.embedded) return <button type="button" {...control}
    onMouseDown={event => event.preventDefault()}>{icon}</button>
  return <ButtonBody input={{
    ...control, icon, iconPosition: 'only', size: props.size, variant: props.variant,
    rounded: props.rounded, loading: props.loading, 'aria-disabled': props['aria-disabled'],
    'aria-describedby': props['aria-describedby'],
  }} feedback={status => <Feedback icon={status} />} />
}

function PasswordAction(props: PasswordProps) {
  const { visible, onVisibilityChange, disabled, ref } = props
  const control = {
    ref, disabled, className: 'action-button action-password',
    'aria-controls': props['aria-controls'],
    'aria-label': visible ? 'Nascondi password' : 'Mostra password',
    onClick: () => onVisibilityChange(!visible),
  }
  const icon = <svg className="action-eye" data-revealed={visible || undefined} aria-hidden="true"
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <g className="eye-upper"><path d="M2 12C6 3 18 3 22 12" /></g>
    <g className="eye-lower"><path d="M2 12C6 21 18 21 22 12" /></g>
    <circle cx="12" cy="12" r="3" />
    <g className="eye-lashes"><path d="M5 12.4 3.3 14.6M9.5 13.9 9 17M14.5 13.9 15 17M19 12.4 20.7 14.6" /></g>
  </svg>
  if (props.embedded) return <button type="button" {...control}
    onMouseDown={event => event.preventDefault()}>{icon}</button>
  return <ButtonBody input={{
    ...control, icon, iconPosition: 'only', size: props.size, variant: props.variant,
    rounded: props.rounded, loading: props.loading, 'aria-disabled': props['aria-disabled'],
    'aria-describedby': props['aria-describedby'],
  }} feedback={status => <Feedback icon={status} />} />
}

function CrossAction(props: CrossProps) {
  const { action, ref, disabled, 'aria-label': label } = props
  const cancel = action === 'remove' && !props.embedded ? props.onCancel : undefined
  const onClick = action === 'close' ? props.onClose : cancel ?? props.onRemove
  const className = 'action-button action-' + action
  // Keep the same button and diagonal when an upload switches to cancellation.
  const icon = <svg className="action-cross" data-cancel={cancel ? '' : undefined}
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6 18 18" />
    <path d="M18 6 6 18" />
    {action === 'remove' && !props.embedded && <circle cx="12" cy="12" r="10" pathLength="1" />}
  </svg>
  if (props.embedded) return <button type="button" ref={ref} className={className + ' ' + props.className}
    disabled={disabled} aria-label={label} onMouseDown={event => event.preventDefault()} onClick={onClick}>{icon}</button>
  return <ButtonBody input={{
    ref, disabled, className, onClick, 'aria-label': label, icon, iconPosition: 'only',
    size: props.size, variant: props.variant, rounded: props.rounded, loading: props.loading,
    'aria-disabled': props['aria-disabled'], 'aria-describedby': props['aria-describedby'],
  }} feedback={status => <Feedback icon={status} />} />
}

function ChevronAction(props: ChevronProps) {
  const { expanded, onExpandedChange, direction = 'right', disabled, ref } = props
  const blocked = disabled || (!props.embedded && (props.loading || String(props['aria-disabled']) === 'true'))
  const gesture = useChevron(expanded, blocked)
  const control = {
    ...gesture, ref, disabled, className: 'action-button action-chevron',
    'data-chevron': direction, 'aria-expanded': expanded, 'aria-controls': props['aria-controls'],
    'aria-label': props['aria-label'], onClick: () => onExpandedChange(!expanded),
  }
  const icon = <Chevron direction={direction} />
  // The text field owns focus, colour and hit area, including its compact size.
  if (props.embedded) return <button type="button" {...control} tabIndex={-1}
    onMouseDown={event => event.preventDefault()}>{icon}</button>
  return <ButtonBody input={{
    ...control, icon, iconPosition: 'only', size: props.size, variant: props.variant,
    rounded: props.rounded, loading: props.loading, 'aria-disabled': props['aria-disabled'],
    'aria-describedby': props['aria-describedby'],
  }} feedback={status => <Feedback icon={status} />} />
}

// Keep the host's native layout. Breadcrumbs owns its ordered list of links,
// and the calendar handles disabled boundaries and focus transfers.
function EmbeddedAction(props: Embedded) {
  const { action, ref, disabled } = props
  const control = {
    ref, disabled, className: 'action-button action-' + action,
    'aria-label': props['aria-label'], 'aria-controls': props['aria-controls'],
  }
  if (action === 'dots') return <button type="button" {...control} aria-expanded={props.expanded}
    onKeyDown={props.onKeyDown} onClick={() => props.onExpandedChange(!props.expanded)}>
    <span className="button-glyph" aria-hidden="true"><Glyph action="dots" /></span>
  </button>
  const Icon = action === 'left' ? ChevronLeft : ChevronRight
  return <button type="button" {...control} onClick={() => props.onStep(action === 'left' ? -1 : 1)}>
    <Icon aria-hidden="true" />
  </button>
}

function DotsMenu({ items, ref, action, ...common }: Extract<Action & Surface, { action: 'dots' }>) {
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

function ActionControl(props: Exclude<Action & Surface, { action: 'dots' }>) {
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
