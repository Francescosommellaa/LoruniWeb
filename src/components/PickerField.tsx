import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { X, type LucideIcon } from 'lucide-react'
import { Field } from './Field'
import { SelectTrigger, type SelectProps } from './Select'
import '../styles/floating-menu.css'
import './TextInput.css'
import './Select.css'
import './Combobox.css'
import './Brace.css'
import './Picker.css'

export type PickerProps = Pick<SelectProps,
  'value' | 'defaultValue' | 'onValueChange' | 'clearable' | 'label' | 'placeholder' | 'description' |
  'errorMessage' | 'size' | 'fullWidth' | 'surface' | 'name' | 'id' | 'required' | 'disabled' | 'invalid'> & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export type PickerPanelProps = {
  id: string
  label: string
  input: RefObject<HTMLElement | null>
  open: boolean
  selected: string
  text: string
  clearable?: boolean
  empty: boolean
  choose: (value: string) => void
  preview: (text: string) => void
  close: () => void
}

type FieldProps = PickerProps & {
  selectionOnly?: boolean
  icon: LucideIcon
  popupName: string
  separator: string
  display: (value: string) => string
  parse: (text: string) => string | null
  edit: (text: string, caret: number, previous: string) => [string, number]
  allowed: (value: string) => boolean
  messages: { malformed: string, unavailable: string, required: string, invalid: string, confirm: string }
  children: (props: PickerPanelProps) => ReactNode
}

export function PickerField(props: FieldProps) {
  const {
    id, name, label, surface, description, required, disabled, invalid, errorMessage, clearable,
    value, defaultValue = '', onValueChange, open: controlled, onOpenChange,
    size = 'touch', fullWidth = true, placeholder, selectionOnly,
    icon: Icon, popupName, separator, display, parse, edit, allowed, messages, children,
  } = props
  const editor = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const native = useRef<HTMLSelectElement>(null)
  const input = selectionOnly ? trigger : editor
  const formControl = selectionOnly ? native : editor
  const root = useRef<HTMLDivElement>(null)
  const popupId = useId()
  const [local, setLocal] = useState(defaultValue)
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState<string>()
  const [checked, setChecked] = useState(false)
  const open = !disabled && (controlled ?? expanded)
  const selected = value ?? local
  const [previous, setPrevious] = useState(selected)
  if (previous !== selected) {
    setPrevious(selected)
    setDraft(undefined)
    setChecked(false)
  }
  const confirmed = display(selected)
  const text = selectionOnly ? confirmed : draft ?? confirmed
  const parsed = text ? parse(text) : ''
  const problem = parsed === null ? messages.malformed
    : parsed && !allowed(parsed) ? messages.unavailable
    : !text && required ? messages.required : ''
  const mismatch = parsed !== selected || text !== confirmed
  const feedback = invalid ? errorMessage || messages.invalid
    : problem || (mismatch ? messages.confirm : '')
  const error = !disabled && feedback && (invalid || checked || (draft === undefined && !!selected))

  function toggle(next: boolean) {
    if (next === open || disabled) return
    if (controlled === undefined) setExpanded(next)
    onOpenChange?.(next)
  }

  function commit(next: string) {
    if (disabled || (next && !allowed(next))) return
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
    formControl.current!.setCustomValidity(feedback)
  }, [feedback, formControl])

  useLayoutEffect(() => {
    const field = formControl.current!
    const form = field.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setChecked(false)
        setDraft(undefined)
        setLocal(defaultValue)
        setExpanded(false)
        const restored = value ?? defaultValue
        field.value = selectionOnly ? restored : display(restored)
      })
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [defaultValue, value, display, selectionOnly, formControl])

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
    {control => <div ref={root} className="picker-field" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) finish()
    }} onKeyDown={event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setDraft(undefined)
      setChecked(false)
      input.current?.focus({ preventScroll: true })
      toggle(false)
    }}>
      {selectionOnly ? <div className="loruni-select floating-toggle" data-full={fullWidth || undefined} data-control-height={size}>
        <SelectTrigger ref={trigger} id={control.id} disabled={disabled} selectedLabel={text || undefined}
          placeholder={placeholder} indicator={<Icon aria-hidden="true" />}
          aria-haspopup="dialog" aria-controls={open ? popupId : undefined} aria-expanded={open}
          aria-required={required} aria-invalid={control['aria-invalid']} aria-describedby={control['aria-describedby']}
          onClick={() => toggle(!open)}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              toggle(true)
            }
          }} />
        {clearable && text && !disabled && <button type="button" className="select-clear"
          aria-label={'Cancella ' + label} onMouseDown={event => event.preventDefault()} onClick={() => choose('')}>
          <X aria-hidden="true" />
        </button>}
        <select hidden ref={native} required={required} disabled={disabled} value={selected}
          name={!feedback ? name : undefined} onChange={event => choose(event.target.value)}
          onInvalid={event => {
            event.preventDefault()
            setChecked(true)
            trigger.current?.focus()
          }}>
          <option value="" />
          {selected && <option value={selected}>{confirmed}</option>}
        </select>
      </div> : <div className="text-input loruni-select floating-toggle" data-full={fullWidth || undefined} data-control-height={size}>
        <input {...control} ref={editor} type="text" inputMode="numeric" autoComplete="off"
          role="combobox" aria-haspopup="dialog" aria-controls={open ? popupId : undefined} aria-expanded={open}
          value={text} placeholder={placeholder} onInvalid={() => setChecked(true)}
          onBlur={event => {
            if (!open && event.currentTarget.parentElement?.contains(event.relatedTarget)) finish()
          }}
          onChange={event => {
            const field = event.currentTarget
            const [next, caret] = edit(field.value, field.selectionStart ?? field.value.length, text)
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
            if (event.key === 'Backspace' && text[start - 1] === separator) {
              field.setSelectionRange(start - 1, start - 1)
            } else if (event.key === 'Delete' && text[start] === separator) {
              field.setSelectionRange(start + 1, start + 1)
            }
          }} />
        <div className="text-input-end">
          {clearable && text && !disabled && <button type="button" className="text-input-clear"
            aria-label={'Cancella ' + label} onMouseDown={event => event.preventDefault()} onClick={() => choose('')}>
            <X aria-hidden="true" />
          </button>}
          <button type="button" aria-label={(open ? 'Chiudi ' : 'Apri ') + popupName + ' ' + label}
            disabled={disabled} aria-haspopup="dialog" aria-controls={open ? popupId : undefined} aria-expanded={open}
            onMouseDown={event => event.preventDefault()} onClick={() => {
              if (open) input.current?.focus({ preventScroll: true })
              toggle(!open)
            }}>
            <Icon aria-hidden="true" />
          </button>
        </div>
      </div>}
      {!selectionOnly && name && !disabled && !feedback && <input type="hidden" name={name} value={selected} />}
      {children({
        id: popupId, input, open, selected, text, label, clearable, choose, empty: !text && !selected,
        preview(next) { setDraft(next); setChecked(false) },
        close: () => toggle(false),
      })}
    </div>}
  </Field>
}
