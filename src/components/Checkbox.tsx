import { useLayoutEffect, useRef, useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { Field } from './Field'
import { choicePress, rebound } from '../motion/elastic-choice'
import { useNativeToggle, type NativeToggleProps } from './useNativeToggle'
import './Checkbox.css'

export type CheckboxProps = NativeToggleProps & {
  indeterminate?: boolean
  invalid?: boolean
  errorMessage?: string
}

export function Checkbox({
  label, id, surface, required, disabled, size = 'default', description, invalid, errorMessage,
  onCheckedChange, indeterminate = false,
  'aria-describedby': describedBy, onChange, onInvalid, ...props
}: CheckboxProps) {
  const [missing, setMissing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const { native, selected, update } = useNativeToggle(input, props, field => {
    setMissing(false)
    field.indeterminate = indeterminate
  })
  const state = indeterminate ? 'mixed' : selected
  const previous = useRef(state)
  const error = invalid || (required && missing && !selected && !disabled)
  const feedback = errorMessage || (invalid ? 'Scelta non valida.' : 'Seleziona questa casella.')

  useLayoutEffect(() => {
    const field = input.current!
    field.indeterminate = indeterminate
    field.setCustomValidity(invalid ? feedback : '')
    if (previous.current !== state && !field.matches(':disabled')) rebound(field.parentElement!)
    previous.current = state
  }, [input, indeterminate, state, invalid, feedback])

  return <div className="loruni-checkbox elastic-choice" data-size={size} {...choicePress}>
    <Field inline id={id} label={label} surface={surface} required={required} disabled={disabled}
      helperText={description} aria-describedby={describedBy}
      validation={error ? { state: 'error', message: feedback }
        : required || invalid !== undefined || errorMessage ? { state: 'neutral', reserve: feedback } : undefined}>
      {control => <span className="checkbox-square elastic-indicator motion-tick">
        <input {...props} {...control} {...native} type="checkbox"
          onInvalid={event => {
            setMissing(event.currentTarget.validity.valueMissing)
            onInvalid?.(event)
          }}
          onChange={event => {
            const next = event.currentTarget.checked
            update(next)
            setMissing(false)
            onChange?.(event)
            // Native activation clears mixed even when the owner keeps the same props.
            event.currentTarget.indeterminate = indeterminate
            onCheckedChange?.(next)
          }} />
        <Check aria-hidden="true" />
        <Minus aria-hidden="true" />
      </span>}
    </Field>
  </div>
}
