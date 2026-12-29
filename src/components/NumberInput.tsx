import { useCallback, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import { Field } from './Field'
import { rebound } from './elastic-choice'
import { numberModel, type NumberOptions, type NumberValue } from './number-model'
import type { TextInputProps } from './TextInput'
import './TextInput.css'
import './NumberInput.css'

export type NumberInputProps = NumberOptions & Pick<TextInputProps,
  'id' | 'name' | 'label' | 'surface' | 'size' | 'required' | 'disabled' | 'readOnly' | 'placeholder' | 'clearable'> & {
  mode?: 'superficie' | 'contatore'
  value?: NumberValue
  defaultValue?: NumberValue
  onValueChange?: (value: NumberValue) => void
  onValueCommit?: (value: NumberValue) => void
  description?: string
  errorMessage?: string
  invalid?: boolean
  fullWidth?: boolean
  showControls?: boolean
  repeatOnHold?: boolean
}

type Direction = -1 | 1
const holdDelay = 450
const holdInterval = 110

function StepButton({ label, direction, disabled, repeat, advance }: {
  label: string
  direction: Direction
  disabled: boolean
  repeat: boolean
  advance: () => void
}) {
  const icon = useRef<HTMLSpanElement>(null)
  const timer = useRef<number>(undefined)
  const repeated = useRef(false)
  const latest = useRef(advance)
  useLayoutEffect(() => { latest.current = advance })

  const stop = useCallback(function stop() {
    window.removeEventListener('blur', stop)
    window.clearTimeout(timer.current)
    if (icon.current) delete icon.current.dataset.press
  }, [])

  useLayoutEffect(() => stop, [disabled, repeat, stop])

  function press() {
    stop()
    window.addEventListener('blur', stop)
    repeated.current = false
    const target = icon.current!
    delete target.dataset.bounce
    target.dataset.press = ''
    if (!repeat) return
    function tick() {
      if (!target.hasAttribute('data-press') || target.closest(':disabled')) return stop()
      repeated.current = true
      timer.current = window.setTimeout(tick, holdInterval)
      latest.current()
    }
    timer.current = window.setTimeout(tick, holdDelay)
  }

  function release() {
    if (!icon.current?.hasAttribute('data-press')) return
    rebound(icon.current)
    stop()
  }

  const Icon = direction > 0 ? Plus : Minus
  return <button type="button" className="number-step" disabled={disabled}
    aria-label={(direction > 0 ? 'Aumenta ' : 'Diminuisci ') + label}
    onMouseDown={event => event.preventDefault()}
    onPointerDown={event => { if (event.isPrimary && event.button === 0 && !disabled) press() }}
    onPointerUp={release} onPointerCancel={stop} onPointerLeave={stop} onLostPointerCapture={stop}
    onBlur={stop}
    onContextMenu={event => { if (!disabled && repeat) event.preventDefault() }}
    onKeyDown={event => {
      if (event.key !== ' ' && event.key !== 'Enter') return
      if (event.repeat) event.preventDefault()
      else if (event.key === ' ') press()
      else repeated.current = false
    }}
    onKeyUp={event => { if (event.key === ' ') release() }}
    onClick={() => {
      if (!repeated.current) advance()
      repeated.current = false
    }}>
    <span ref={icon} className="elastic-indicator" aria-hidden="true"><Icon /></span>
  </button>
}

export function NumberInput({
  mode = 'superficie', label, id, name, surface, size = 'large', required, disabled, readOnly,
  placeholder, description, errorMessage, invalid, clearable, repeatOnHold = false,
  fullWidth = true, showControls = true, value, defaultValue = null, onValueChange, onValueCommit,
  min, max, step, precision, format, currency, locale, prefix, suffix,
}: NumberInputProps) {
  const model = useMemo(() => numberModel({ min, max, step, precision, format, currency, locale, prefix, suffix }),
    [min, max, step, precision, format, currency, locale, prefix, suffix])
  const input = useRef<HTMLInputElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const current = value === undefined ? local : value
  const [draft, setDraft] = useState<{ text: string, original: NumberValue }>()
  const [focused, setFocused] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const [checked, setChecked] = useState(false)
  const [previous, setPrevious] = useState(current)
  const parsed = draft ? model.parse(draft.text) : current
  if (!Object.is(previous, current)) {
    setPrevious(current)
    // An echoed edit keeps its original spelling and Escape target.
    if (draft && parsed !== current) setDraft(undefined)
  }
  const confirmed = draft ? draft.original : current
  const locked = !!(disabled || readOnly)
  const problem = parsed === undefined || (parsed !== null && !model.valid(parsed))
  const missing = required && parsed === null
  const message = invalid ? errorMessage || 'Controlla il valore.'
    : problem ? errorMessage || 'Controlla il numero, i limiti e le cifre decimali.'
    : missing ? 'Inserisci un valore.' : ''
  const showError = !disabled && message && (invalid || checked || (!draft && problem))
  const text = draft?.text ?? (problem ? String(current) : focused && !locked ? model.edit(current) : model.display(current))
  const counter = mode === 'contatore'

  // Changing the native value on entry otherwise collapses an existing selection.
  const selectOnEntry = useEffectEvent(() => {
    if (!draft && !locked && !problem && model.display(current) !== text) input.current!.select()
  })
  useLayoutEffect(() => { if (focused) selectOnEntry() }, [focused])

  // On narrow screens retain the complete amount even when native text scrolls.
  useLayoutEffect(() => {
    const field = input.current!
    const measure = () => setOverflow(field.scrollWidth > field.clientWidth)
    if (!text || focused) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(field)
    return () => observer.disconnect()
  }, [text, focused])
  const hint = overflow && !focused && !problem && text ? [text, description].filter(Boolean).join(' · ') : description

  useLayoutEffect(() => {
    input.current!.setCustomValidity(message || (draft ? 'Conferma il valore.' : ''))
  }, [message, draft])

  useLayoutEffect(() => {
    const form = input.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setDraft(undefined)
        setChecked(false)
        setLocal(defaultValue)
      })
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [defaultValue])

  function update(next: NumberValue) {
    if (next === current) return
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
  }

  function edit(raw: string) {
    setChecked(false)
    setDraft({ text: raw, original: confirmed })
    const next = model.parse(raw)
    if (next !== undefined) update(next)
  }

  function commit(next: NumberValue) {
    update(next)
    setDraft(undefined)
    setChecked(true)
    onValueCommit?.(next)
  }

  function finish() {
    if (locked) return
    if (draft && parsed !== undefined && !message) commit(parsed)
    else setChecked(true)
  }

  function advance(direction: Direction) {
    const next = model.shift(parsed, direction)
    if (locked || next === undefined) return
    const row = input.current!.closest<HTMLElement>('.number-row')!
    if (model.shift(next, direction) === undefined && row.querySelector('.number-step:focus')) {
      input.current!.focus({ preventScroll: true })
    }
    commit(next)
    row.dataset.step = direction > 0 ? 'up' : 'down'
    const animation = row.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'number-step')
    if (!animation) {
      delete row.dataset.step
      return
    }
    animation.currentTime = 0
    const clear = () => { if (!row.getAnimations().includes(animation)) delete row.dataset.step }
    animation.finished.then(clear, clear)
  }

  function button(direction: Direction) {
    return showControls && <StepButton label={label} direction={direction} repeat={repeatOnHold}
      disabled={locked || model.shift(parsed, direction) === undefined} advance={() => advance(direction)} />
  }

  return <div className="number-input" data-full={fullWidth || undefined}>
    <Field {...{ id, label, surface, required, disabled }} helperText={hint}
      validation={showError ? { state: 'error', message } : { state: 'neutral' }}>
      {control => <>
        <div className="number-row elastic-choice" data-mode={mode}>
          {counter && button(-1)}
          <div className="text-input number-editor" data-size={size}>
            <input {...control} ref={input} type="text" role="spinbutton" autoComplete="off"
              inputMode={model.places ? 'decimal' : 'numeric'} readOnly={readOnly}
              placeholder={placeholder} value={text} aria-valuemin={min} aria-valuemax={max}
              aria-valuenow={parsed ?? undefined} aria-valuetext={problem ? text : model.display(parsed ?? null) || 'Vuoto'}
              onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); finish() }}
              onInvalid={() => setChecked(true)}
              onChange={event => edit(event.target.value)}
              onKeyDown={event => {
                if (locked || event.nativeEvent.isComposing) return
                if (event.key === 'Enter') {
                  event.preventDefault()
                  finish()
                } else if (event.key === 'Escape') {
                  event.preventDefault()
                  update(confirmed)
                  setDraft(undefined)
                  setChecked(false)
                } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  if (!event.repeat || repeatOnHold) advance(event.key === 'ArrowUp' ? 1 : -1)
                }
              }} />
            <div className="text-input-end">
              {clearable && !locked && text && <button type="button" className="text-input-clear"
                aria-label={'Cancella ' + label} onMouseDown={event => event.preventDefault()}
                onClick={() => { input.current!.focus(); edit('') }}><X aria-hidden="true" /></button>}
              {!counter && button(-1)}
              {!counter && button(1)}
            </div>
          </div>
          {counter && button(1)}
        </div>
        {name && !disabled && !message && (confirmed === null || model.valid(confirmed)) &&
          <input type="hidden" name={name} value={model.serialize(confirmed)} />}
      </>}
    </Field>
  </div>
}
