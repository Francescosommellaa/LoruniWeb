import { useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactElement } from 'react'
import { ActionButton } from './ActionButton'
import { Field, type FieldProps } from './Field'
import './TextInput.css'

type NativeProps = Omit<ComponentPropsWithRef<'input'>,
  keyof FieldProps | 'size' | 'type' | 'aria-invalid' | 'dangerouslySetInnerHTML'>

export type InputProps = NativeProps & Omit<FieldProps, 'children'> & {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'search'
  size?: 'small' | 'medium' | 'large'
  prefix?: string
  suffix?: string
  startIcon?: ReactElement
  endIcon?: ReactElement
  clearable?: boolean
}

export function Input({
  id, label, surface, required, disabled, helperText, validation, 'aria-describedby': describedBy,
  type = 'text', size = 'large', prefix, suffix, startIcon, endIcon, clearable, readOnly,
  placeholder, onKeyDown, ref, ...native
}: InputProps) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const revealed = password && visible && !disabled
  if (visible && !revealed) setVisible(false)

  // Keep the focus outline on the native input. Only fixed text needs measuring.
  useLayoutEffect(() => {
    if (!prefix && !suffix) return
    const field = input.current!
    const parts = field.parentElement!.querySelectorAll<HTMLElement>('.input-affix')
    const measure = () => {
      for (const part of parts) {
        const width = part.getBoundingClientRect().width
        field.style.setProperty('--input-' + part.dataset.side, `calc(${width}px + var(--gap))`)
      }
    }
    const observer = new ResizeObserver(measure)
    for (const part of parts) observer.observe(part)
    measure()
    return () => {
      observer.disconnect()
      field.style.removeProperty('--input-prefix')
      field.style.removeProperty('--input-suffix')
    }
  }, [prefix, suffix])

  function clear() {
    const field = input.current!
    if (field.readOnly || field.matches(':disabled') || !field.value) return
    field.focus()
    // Use the browser setter so React observes the edit in controlled inputs too.
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
    setter.call(field, '')
    if (revealed) setVisible(false)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  }

  return <Field {...{ id, label, surface, required, disabled, helperText, validation }}
    aria-describedby={describedBy}>
    {control => <div className="text-input" data-size={size}>
      <input {...native} {...control} ref={input} type={revealed ? 'text' : type}
        aria-describedby={[control['aria-describedby'], prefix && control.id + '-prefix',
          suffix && control.id + '-suffix'].filter(Boolean).join(' ') || undefined}
        placeholder={placeholder || (clearable ? ' ' : undefined)} readOnly={readOnly}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (type !== 'search' || event.key !== 'Escape' || event.defaultPrevented ||
            event.nativeEvent.isComposing || readOnly || disabled || !event.currentTarget.value) return
          event.preventDefault()
          event.stopPropagation()
          clear()
        }} />
      {prefix && <span id={control.id + '-prefix'} className="input-affix" data-side="prefix">{prefix}</span>}
      {suffix && <span id={control.id + '-suffix'} className="input-affix" data-side="suffix">{suffix}</span>}
      {startIcon && <span className="text-input-start" aria-hidden="true">{startIcon}</span>}
      <div className="text-input-end">
        {endIcon && <span aria-hidden="true">{endIcon}</span>}
        {clearable && <ActionButton action="remove" embedded className="text-input-clear" aria-label={'Cancella ' + label}
          disabled={disabled || readOnly} onRemove={clear} />}
        {password && <ActionButton action="password" embedded aria-controls={control.id}
          disabled={disabled} visible={revealed} onVisibilityChange={setVisible} />}
      </div>
    </div>}
  </Field>
}
