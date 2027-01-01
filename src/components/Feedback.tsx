import { useId, useLayoutEffect, useRef, useState, type FormEvent, type ReactElement } from 'react'
import { flushSync } from 'react-dom'
import { Angry, Frown, Laugh, Smile } from 'lucide-react'
import { Button } from './Button'
import { ControlHint } from './ControlHint'
import { IconCircle } from './IconCircle'
import { Select, type SelectOption } from './Select'
import { Textarea } from './Textarea'
import { rebound } from '../motion/elastic-choice'
import { positionSelect, prepareSelect } from './select-position'
import '../styles/materials.css'
import '../styles/floating-menu.css'
import './Feedback.css'

const ratings = [
  ['poor', 'Molto negativa', Angry, 'error'],
  ['fair', 'Negativa', Frown, 'warning'],
  ['good', 'Positiva', Smile, 'info'],
  ['great', 'Molto positiva', Laugh, 'success'],
] as const

export type FeedbackValue = {
  comment: string
  rating?: typeof ratings[number][0]
  topic?: string
  metadata?: Readonly<Record<string, string | number | boolean>>
}

export type FeedbackProps = {
  inline?: boolean
  label?: string
  prompt?: string
  prefixIcon?: ReactElement
  suffixIcon?: ReactElement
  surface?: 'light' | 'dark'
  topics?: readonly SelectOption[]
  metadata?: FeedbackValue['metadata']
  onSubmit: (value: FeedbackValue) => void | Promise<void>
}

export function Feedback({
  inline, label = 'Feedback', prompt = 'Com’è stata la tua esperienza?', prefixIcon, suffixIcon,
  surface = 'light', topics, metadata, onSubmit,
}: FeedbackProps) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  const [rating, setRating] = useState<FeedbackValue['rating']>()
  const [comment, setComment] = useState('')
  const [topic, setTopic] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const sending = status === 'sending'
  const hasTopics = topics && topics.length > 0
  const valid = Boolean(comment.trim()) && (!hasTopics ||
    topics.some(option => !option.disabled && option.value === topic && topic !== ''))

  useLayoutEffect(() => {
    if (!open || inline) return
    return positionSelect(trigger.current!, panel.current!)
  }, [open, inline])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!valid || sending) return
    setStatus('sending')
    try {
      await onSubmit({ comment: comment.trim(), rating, topic: hasTopics ? topic : undefined, metadata })
    } catch {
      setStatus('error')
      return
    }
    if (panel.current?.matches(':popover-open')) {
      panel.current.hidePopover()
      trigger.current?.focus({ preventScroll: true })
    }
    setComment('')
    setRating(undefined)
    setTopic('')
    setStatus(inline ? 'sent' : 'idle')
  }

  const form = <form className="feedback-form floating-caption" onSubmit={submit}
    onChange={() => { if (!sending) setStatus('idle') }} aria-label={label}>
    <div className="feedback-question">
      <span id={id + '-prompt'}>{prompt}</span>
      <div role="radiogroup" aria-labelledby={id + '-prompt'} className="feedback-ratings elastic-choice">
        {ratings.map(([value, name, face, variant]) =>
          <ControlHint key={value}><label title={name}>
            <input type="radio" name={id} value={value} aria-label={name} checked={rating === value}
              disabled={sending} onChange={event => {
                setRating(value)
                rebound(event.currentTarget.nextElementSibling as HTMLElement)
              }} />
            <span className="elastic-indicator">
              <IconCircle icon={face} variant={variant} solid={rating === value} />
            </span>
          </label></ControlHint>)}
      </div>
    </div>
    {hasTopics && <Select label="Argomento" options={topics} required surface={surface} disabled={sending}
      placeholder="Scegli un argomento" value={topic} onValueChange={value => {
        setTopic(value)
        setStatus('idle')
      }} />}
    <Textarea label="Commento" placeholder="Scrivi il tuo feedback…" surface={surface}
      value={comment} required readOnly={sending} autoComplete="off" maxRows={6}
      onChange={event => setComment(event.target.value)} />
    <div className="feedback-footer">
      <span role="status">{status === 'sent' ? 'Grazie!' : status === 'error' ? 'Invio non riuscito. Riprova.' : ''}</span>
      <Button type="submit" disabled={!valid} loading={sending}>Invia</Button>
    </div>
  </form>

  if (inline) return <div className="feedback-inline material-base" data-surface={surface}>{form}</div>

  return <>
    <Button ref={trigger} className="feedback-trigger" variant="outline" aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
      popoverTarget={id} prefixIcon={prefixIcon} suffixIcon={suffixIcon}>{label}</Button>
    <div ref={panel} id={id} popover="auto" role="dialog" aria-label={label} data-surface={surface}
      className="feedback-panel floating-menu material-menu brace" inert={!open}
      onKeyDownCapture={event => {
        // Select closes its own list. Don't let the same Esc dismiss the parent too.
        if (event.key === 'Escape' && event.currentTarget.querySelector(':popover-open')) event.preventDefault()
      }}
      onBeforeToggle={event => {
        if (event.target !== event.currentTarget) return
        if (event.newState === 'open') {
          // Mount the fields on first use, before measuring the folded surface.
          if (!ready) flushSync(() => setReady(true))
          prepareSelect(trigger.current!, event.currentTarget)
        }
        setOpen(event.newState === 'open')
      }}
      onToggle={event => {
        const popup = event.currentTarget
        if (event.target !== popup || event.newState !== 'open' || popup.contains(document.activeElement)) return
        const choice = popup.querySelector<HTMLInputElement>('input:checked') ??
          popup.querySelector<HTMLInputElement>('input[type="radio"]')
        choice?.focus({ preventScroll: true })
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (next && next !== trigger.current && !event.currentTarget.contains(next)) event.currentTarget.hidePopover()
      }}>
      {ready && form}
    </div>
  </>
}
