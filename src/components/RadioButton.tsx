import {
  createContext, useContext, useEffectEvent, useId, useImperativeHandle, useLayoutEffect, useRef, useState,
  type ComponentPropsWithRef,
} from 'react'
import { CircleAlert } from 'lucide-react'
import { Field, type FieldProps } from './Field'
import { choicePress, rebound, type ChoiceSize } from '../motion/elastic-choice'
import './RadioButton.css'

type OptionText = Pick<FieldProps, 'label'> & { description?: string }
export type RadioButtonProps = OptionText & Omit<ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'children' | 'size' | 'form' | 'name' | 'required' | 'checked' | 'defaultChecked' |
  'defaultValue' | 'value' | 'aria-checked' | 'aria-invalid' | 'dangerouslySetInnerHTML'> & {
    value: string
  }

export type RadioGroupProps = OptionText & Pick<FieldProps, 'surface'> &
  Omit<ComponentPropsWithRef<'fieldset'>, 'role' | 'defaultValue' | 'aria-invalid' | 'aria-orientation'> & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    size?: ChoiceSize
    orientation?: 'vertical' | 'horizontal'
    required?: boolean
    invalid?: boolean
    errorMessage?: string
  }

type Group = Pick<RadioGroupProps, 'value' | 'size' | 'surface' | 'form' | 'required' | 'disabled'> & {
  name: string
  select: (next: string) => void
}
const RadioContext = createContext<Group | null>(null)

export function RadioGroup({
  id, label, name, form, surface = 'light', size = 'default', orientation = 'vertical',
  value, defaultValue, onValueChange, disabled, required, invalid, description, errorMessage,
  ref, className, children, 'aria-describedby': describedBy, onInvalid, ...props
}: RadioGroupProps) {
  const generated = useId()
  const groupId = id ?? generated
  const hint = description && groupId + '-hint'
  const status = groupId + '-status'
  const fieldset = useRef<HTMLFieldSetElement>(null)
  useImperativeHandle(ref, () => fieldset.current!, [])
  const [local, setLocal] = useState(defaultValue)
  const [missing, setMissing] = useState(false)
  const selected = value ?? local
  const feedback = errorMessage || (invalid ? 'Scelta non valida.' : 'Scegli un’opzione.')
  const error = invalid || (required && missing && !disabled)

  function select(next: string) {
    if (next === selected) return
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
  }

  // A fieldset cannot block submission. Anchor explicit group errors on one
  // enabled radio, keeping the error text and invalid state on the group.
  useLayoutEffect(() => {
    const radios = Array.from(fieldset.current!.querySelectorAll<HTMLInputElement>('input[type=radio]'))
    const active = radios.find(el => el.checked && el.matches(':enabled'))
    const target = active ?? radios.find(el => el.matches(':enabled'))
    const unavailable = required && !active && radios.some(el => el.checked)
    for (const radio of radios) {
      radio.setCustomValidity(radio === target && (invalid || unavailable) ? feedback : '')
    }
    if (active || !target) setMissing(false)
  }, [selected, invalid, feedback, disabled, required, children])

  const restore = useEffectEvent(() => {
    const group = fieldset.current
    if (!group) return
    setMissing(false)
    if (value === undefined) setLocal(defaultValue)
    for (const input of group.querySelectorAll<HTMLInputElement>('input[type=radio]')) {
      input.checked = input.value === (value ?? defaultValue)
    }
  })
  useLayoutEffect(() => {
    const owner = fieldset.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) restore()
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form])

  return <fieldset {...props} ref={fieldset} id={groupId} form={form} disabled={disabled}
    className={['loruni-field radio-group', className].filter(Boolean).join(' ')}
    data-surface={surface} data-validation={error ? 'error' : undefined}
    role="radiogroup" aria-orientation={orientation} aria-required={required} aria-invalid={error || undefined}
    aria-disabled={disabled || undefined}
    aria-describedby={[describedBy, hint, error && status].filter(Boolean).join(' ') || undefined}
    onInvalid={event => {
      if (required && !invalid) setMissing(true)
      onInvalid?.(event)
    }}>
    <legend>{label}{required && <span aria-hidden="true">&nbsp;*</span>}</legend>
    {hint && <div id={hint} className="field-hint">{description}</div>}
    <div className="radio-options">
      <RadioContext.Provider value={{ name: name || generated, form, size, surface, disabled, required, value: selected, select }}>
        {children}
      </RadioContext.Provider>
    </div>
    {(required || error || errorMessage) && <div className="field-status" id={status}
      role={error ? 'alert' : undefined} aria-hidden={!error}>
      <CircleAlert aria-hidden="true" />{feedback}
    </div>}
  </fieldset>
}

export function RadioButton({
  value, id, label, description, disabled, ref, onChange, 'aria-describedby': describedBy, ...props
}: RadioButtonProps) {
  const group = useContext(RadioContext)
  if (!group) throw Error('RadioButton richiede RadioGroup.')
  const checked = group.value === value
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const previous = useRef(checked)
  useLayoutEffect(() => {
    const field = input.current!
    if (!checked) delete field.parentElement!.dataset.bounce
    else if (!previous.current && field.matches(':enabled')) rebound(field.parentElement!)
    previous.current = checked
  }, [checked])

  return <div className="elastic-choice loruni-radio" data-size={group.size} {...choicePress}>
    <Field inline id={id} label={label} surface={group.surface} disabled={group.disabled || disabled}
      helperText={description} aria-describedby={describedBy}>
      {control => <span className="elastic-indicator radio-circle">
        <input {...props} {...control} ref={input} type="radio" name={group.name} form={group.form}
          required={group.required && !control.disabled} checked={checked} value={value}
          onChange={event => {
            if (event.currentTarget.checked) group.select(value)
            onChange?.(event)
          }} />
        <span className="radio-core motion-core" aria-hidden="true" />
      </span>}
    </Field>
  </div>
}
