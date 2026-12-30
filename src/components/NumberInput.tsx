import { useEffectEvent, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ActionButton } from './ActionButton'
import { Field } from './Field'
import { numberModel, type NumberOptions, type NumberValue } from './number-model'
import type { InputProps } from './Input'
import './TextInput.css'
import { useInputAffixes } from './use-input-affixes'
import './NumberInput.css'

export type NumberInputProps = NumberOptions & Pick<InputProps,
  'id' | 'name' | 'label' | 'surface' | 'size' | 'required' | 'disabled' | 'readOnly' | 'placeholder' | 'clearable' |
  'rounded' | 'dividers' | 'form' | 'ref' | 'aria-describedby'> & {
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
type Draft = { original: NumberValue, text: string, restored?: false }
  | { original: number, restored: true, text?: never }

const restoredMessage = 'Valore obbligatorio ripristinato.'

export function NumberInput({
  mode = 'superficie', label, id, name, surface, size = 'large', required, disabled, readOnly,
  ref, form, 'aria-describedby': describedBy, rounded, dividers = true,
  placeholder, description, errorMessage, invalid, clearable, repeatOnHold = false,
  fullWidth = true, showControls = true, value, defaultValue = null, onValueChange, onValueCommit,
  min, max, step, precision, format, currency, locale, prefix, suffix,
}: NumberInputProps) {
  const model = useMemo(() => numberModel({ min, max, step, precision, format, currency, locale, prefix, suffix }),
    [min, max, step, precision, format, currency, locale, prefix, suffix])
  const input = useRef<HTMLInputElement>(null)
  const affixes = useInputAffixes(input, prefix, suffix)
  useImperativeHandle(ref, () => input.current!, [])
  const [local, setLocal] = useState(defaultValue)
  const current = value === undefined ? local : value
  const [draft, setDraft] = useState<Draft>()
  const [focused, setFocused] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const [checked, setChecked] = useState(false)
  const [previous, setPrevious] = useState(current)
  const parsed = draft?.restored ? draft.original : draft ? model.parse(draft.text) : current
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
    : missing ? 'Inserisci un valore.' : draft?.restored ? restoredMessage : ''
  const showError = !disabled && message && (invalid || checked || (!draft && problem))
  const text = draft?.text ?? (problem ? String(current) : focused && !locked ? model.edit(current) : model.formatted(current))
  const counter = mode === 'contatore'
  const example = min !== undefined && min > 0 ? min : max !== undefined && max < 0 ? max : 0

  // Changing the native value on entry otherwise collapses an existing selection.
  const selectOnEntry = useEffectEvent(() => {
    if ((!draft || draft.restored) && !locked && !problem && model.formatted(current) !== text) input.current!.select()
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
  const hint = overflow && !focused && !problem && text ? [model.display(current), description].filter(Boolean).join(' · ') : description

  useLayoutEffect(() => {
    input.current!.setCustomValidity(message || (draft ? 'Conferma il valore.' : ''))
  }, [message, draft])

  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setDraft(undefined)
        setChecked(false)
        setLocal(defaultValue)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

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
    if (draft && missing && confirmed !== null && model.valid(confirmed)) {
      // Revert the edit without committing an empty value or updating dependent calculations.
      update(confirmed)
      setDraft({ original: confirmed, restored: true })
    } else if (draft?.restored) setDraft(undefined)
    else if (draft && parsed !== undefined && !message) return commit(parsed)
    setChecked(true)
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

  function button(direction: Direction, controls: string) {
    return showControls && <ActionButton action={direction > 0 ? 'increment' : 'decrement'} embedded
      size={counter ? size : undefined}
      aria-label={(direction > 0 ? 'Aumenta ' : 'Diminuisci ') + label} aria-controls={controls}
      disabled={locked || model.shift(parsed, direction) === undefined} repeatOnHold={repeatOnHold} onStep={advance} />
  }

  return <div className="number-input" data-full={fullWidth || undefined}>
    <Field {...{ id, label, surface, required, disabled }} helperText={hint} aria-describedby={describedBy}
      validation={showError ? { state: 'error', message } : { state: 'neutral', reserve: required ? restoredMessage : undefined }}>
      {control => {
        const affix = affixes(control)
        return <>
          <div className="number-row elastic-choice" data-mode={mode}>
            {counter && button(-1, control.id)}
            <div className="text-input input-control number-editor" data-size={size}
              data-rounded={rounded || undefined} data-dividers={dividers || undefined}>
              <input {...control} ref={input} type="text" role="spinbutton" autoComplete="off" form={form}
                aria-describedby={affix.describedBy}
                inputMode={model.places ? 'decimal' : 'numeric'} readOnly={readOnly}
                placeholder={placeholder || 'Es. ' + model.edit(example)}
                value={text} aria-valuemin={min} aria-valuemax={max}
                aria-valuenow={parsed ?? undefined} aria-valuetext={problem ? text : model.display(parsed ?? null) || 'Vuoto'}
                onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); finish() }}
                onInvalid={() => missing ? finish() : setChecked(true)}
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
              {affix.parts}
              <div className="text-input-end">
                {clearable && !locked && <ActionButton action="remove" embedded className="text-input-clear"
                  aria-label={'Cancella ' + label}
                  onRemove={() => { input.current!.focus(); edit('') }} />}
                {!counter && button(-1, control.id)}
                {!counter && button(1, control.id)}
              </div>
            </div>
            {counter && button(1, control.id)}
          </div>
          {name && !disabled && !message && (confirmed === null || model.valid(confirmed)) &&
            <input type="hidden" name={name} form={form} value={model.serialize(confirmed)} />}
        </>
      }}
    </Field>
  </div>
}
