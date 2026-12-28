import { useEffectEvent, useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { Check, Minus } from 'lucide-react'
import { Field, type FieldProps } from './Field'
import './Checkbox.css'

export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'size' | 'children' | 'aria-checked' | 'aria-invalid' | 'defaultValue' | 'dangerouslySetInnerHTML'> &
  Pick<FieldProps, 'label' | 'surface'> & {
    size?: 'compact' | 'default' | 'touch' | 'large'
    onCheckedChange?: (checked: boolean) => void
    indeterminate?: boolean
    invalid?: boolean
    description?: string
    errorMessage?: string
  }

// Restart the same CSS animation from its visible scale, including mid-rebound.
// CSS can cancel it immediately on press or on a live preference change.
function rebound(square: HTMLElement) {
  square.style.setProperty('--from-scale', getComputedStyle(square).scale)
  square.dataset.bounce = ''
  const bounce = square.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'checkbox-bounce')
  if (!bounce) {
    delete square.dataset.bounce
    return
  }
  bounce.currentTime = 0
  bounce.play()
  const clear = () => {
    if (!square.getAnimations().some(a => a instanceof CSSAnimation && a.animationName === 'checkbox-bounce')) {
      delete square.dataset.bounce
    }
  }
  bounce.finished.then(clear, clear)
}

export function Checkbox({
  label, id, surface, required, disabled, size = 'default', description, invalid, errorMessage,
  checked, defaultChecked = false, onCheckedChange, indeterminate = false, ref, form,
  'aria-describedby': describedBy, onChange, onInvalid, ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const [local, setLocal] = useState(defaultChecked)
  const [missing, setMissing] = useState(false)
  const selected = checked ?? local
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
  }, [indeterminate, state, invalid, feedback])

  // Read the latest controlled props after the form owner's reset handler.
  const restore = useEffectEvent(() => {
    const field = input.current
    if (!field) return
    setMissing(false)
    if (checked === undefined) setLocal(field.checked)
    else field.checked = checked
    field.indeterminate = indeterminate
  })
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented) restore()
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form])

  return <div className="loruni-checkbox" data-size={size}>
    <Field inline id={id} label={label} surface={surface} required={required} disabled={disabled}
      helperText={description} aria-describedby={describedBy}
      validation={error ? { state: 'error', message: feedback } : undefined}>
      {control => <span className="checkbox-square">
        <input {...props} {...control} ref={input} form={form} type="checkbox" checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          onInvalid={event => {
            setMissing(event.currentTarget.validity.valueMissing)
            onInvalid?.(event)
          }}
          onChange={event => {
            const next = event.currentTarget.checked
            if (checked === undefined) setLocal(next)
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
