import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { CalendarDays, X } from 'lucide-react'
import { Field } from './Field'
import { DateCalendar } from './DateCalendar'
import { allowed, displayDate, editDate, parseDate, todayLocal, valid, type DateLimits } from './calendar-date'
import type { SelectProps } from './Select'
import '../styles/floating-menu.css'
import './TextInput.css'
import './Select.css'
import './Combobox.css'
import './Brace.css'
import './DatePicker.css'

export type DatePickerProps = DateLimits & Pick<SelectProps,
  'value' | 'defaultValue' | 'onValueChange' | 'clearable' | 'label' | 'placeholder' | 'description' |
  'errorMessage' | 'size' | 'fullWidth' | 'surface' | 'name' | 'id' | 'required' | 'disabled' | 'invalid'> & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultMonth?: string
  locale?: string
  showToday?: boolean
  showOutsideDays?: boolean
}

export function DatePicker(props: DatePickerProps) {
  const {
    id, name, label, surface, description, required, disabled, invalid, errorMessage, clearable,
    value, defaultValue = '', onValueChange, open: controlled, onOpenChange,
    size = 'touch', fullWidth = true, placeholder = 'GG/MM/AAAA', defaultMonth,
    locale = 'it-IT', showToday = true, showOutsideDays = true, minDate, maxDate,
  } = props
  const input = useRef<HTMLInputElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const popupId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState<string>()
  const [checked, setChecked] = useState(false)
  const [today, setToday] = useState(todayLocal)
  const open = !disabled && (controlled ?? expanded)
  const selected = value ?? local
  const [previous, setPrevious] = useState(selected)
  if (previous !== selected) {
    setPrevious(selected)
    setDraft(undefined)
    setChecked(false)
  }
  const confirmed = valid(selected) ? displayDate(selected) : selected
  const text = draft ?? confirmed
  const parsed = text ? parseDate(text) : ''
  const problem = parsed === null ? 'Inserisci una data valida in GG/MM/AAAA.'
    : parsed && !allowed(parsed, props) ? 'Questa data non è disponibile.'
    : !text && required ? 'Inserisci una data.' : ''
  const mismatch = parsed !== selected || text !== confirmed
  const feedback = invalid ? errorMessage || 'Verifica la data.'
    : problem || (mismatch ? 'Conferma la data con Invio.' : '')
  const error = !disabled && feedback && (invalid || checked || (draft === undefined && !!selected))
  const month = defaultMonth?.length === 7 ? defaultMonth + '-01' : defaultMonth
  let initial = valid(selected) ? selected : month && valid(month) ? month : today
  if (minDate && valid(minDate) && initial < minDate) initial = minDate
  if (maxDate && valid(maxDate) && initial > maxDate) initial = maxDate

  function toggle(next: boolean) {
    if (next === open || disabled) return
    if (next) setToday(todayLocal())
    if (controlled === undefined) setExpanded(next)
    onOpenChange?.(next)
  }

  function commit(next: string) {
    if (disabled || (next && !allowed(next, props))) return
    setDraft(undefined)
    setChecked(!next && !!required)
    if (value === undefined) setLocal(next)
    if (next !== selected) onValueChange?.(next)
  }

  function finish() {
    if (disabled) return
    if (parsed === null || (parsed && problem)) setChecked(true)
    else if (draft !== undefined) commit(parsed)
    else setChecked(true)
    toggle(false)
  }

  function choose(next: string) {
    input.current?.focus({ preventScroll: true })
    commit(next)
    toggle(false)
  }

  useLayoutEffect(() => {
    input.current!.setCustomValidity(feedback)
  }, [feedback])

  useLayoutEffect(() => {
    const field = input.current!
    const form = field.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setChecked(false)
        setDraft(undefined)
        setLocal(defaultValue)
        setExpanded(false)
        const restored = value ?? defaultValue
        field.value = valid(restored) ? displayDate(restored) : restored
      })
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [defaultValue, value])

  useEffect(() => {
    if (!open) return
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) toggle(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  })

  return <Field {...{ id, label, surface, required, disabled }} helperText={description}
    validation={error ? { state: 'error', message: feedback } : { state: 'neutral' }}>
    {control => <div ref={root} className="date-picker" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) finish()
    }} onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setDraft(undefined)
      setChecked(false)
      input.current?.focus({ preventScroll: true })
      toggle(false)
    }}>
      <div className="text-input loruni-select floating-toggle" data-full={fullWidth || undefined} data-control-height={size}>
        <input {...control} ref={input} type="text" inputMode="numeric" autoComplete="off"
          role="combobox" aria-haspopup="dialog" aria-controls={open ? popupId : undefined} aria-expanded={open}
          value={text} placeholder={placeholder} onInvalid={() => setChecked(true)}
          onBlur={event => {
            if (!open && event.currentTarget.parentElement?.contains(event.relatedTarget)) finish()
          }}
          onChange={event => {
            const field = event.currentTarget
            const [next, caret] = editDate(field.value, field.selectionStart ?? field.value.length, text)
            field.value = next
            field.setSelectionRange(caret, caret)
            setDraft(next)
            setChecked(false)
          }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Enter' || event.key === 'ArrowDown') {
              event.preventDefault()
              if (event.key === 'Enter') finish()
              else toggle(true)
            }
            const field = event.currentTarget
            const start = field.selectionStart ?? 0
            if (field.selectionEnd !== start) return
            if (event.key === 'Backspace' && text[start - 1] === '/') {
              field.setSelectionRange(start - 1, start - 1)
            } else if (event.key === 'Delete' && text[start] === '/') {
              field.setSelectionRange(start + 1, start + 1)
            }
          }} />
        <div className="text-input-end">
          {clearable && text && !disabled && <button type="button" className="text-input-clear"
            aria-label={'Cancella ' + label} onMouseDown={event => event.preventDefault()} onClick={() => choose('')}>
            <X aria-hidden="true" />
          </button>}
          <button type="button" aria-label={(open ? 'Chiudi calendario ' : 'Apri calendario ') + label}
            disabled={disabled} aria-haspopup="dialog" aria-controls={open ? popupId : undefined} aria-expanded={open}
            onMouseDown={event => event.preventDefault()} onClick={() => {
              if (open) input.current?.focus({ preventScroll: true })
              toggle(!open)
            }}>
            <CalendarDays aria-hidden="true" />
          </button>
        </div>
      </div>
      {name && !disabled && !feedback && <input type="hidden" name={name} value={selected} />}
      <DateCalendar {...{ input, open, initial, today, selected, label, locale, showToday, showOutsideDays,
        clearable, minDate, maxDate, isDateDisabled: props.isDateDisabled, choose }}
        id={popupId} empty={!text && !selected} close={() => toggle(false)} />
    </div>}
  </Field>
}
