import { useImperativeHandle, useRef, useState, type ComponentPropsWithRef, type ReactElement } from 'react'
import { Eye, EyeOff, X } from 'lucide-react'
import { Field, type FieldProps } from './Field'
import './TextInput.css'

type NativeProps = Omit<ComponentPropsWithRef<'input'>,
  keyof FieldProps | 'size' | 'type' | 'aria-invalid' | 'dangerouslySetInnerHTML'>

export type TextInputProps = NativeProps & Omit<FieldProps, 'children'> & {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url' | 'search'
  size?: 'small' | 'medium' | 'large'
  startIcon?: ReactElement
  endIcon?: ReactElement
  clearable?: boolean
}

export function TextInput({
  id, label, surface, required, disabled, helperText, validation, 'aria-describedby': describedBy,
  type = 'text', size = 'large', startIcon, endIcon, clearable, readOnly,
  placeholder, ref, ...native
}: TextInputProps) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const revealed = password && visible && !disabled
  if (visible && !revealed) setVisible(false)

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
        placeholder={placeholder || (clearable ? ' ' : undefined)} readOnly={readOnly} />
      {startIcon && <span className="text-input-start" aria-hidden="true">{startIcon}</span>}
      <div className="text-input-end">
        {endIcon && <span aria-hidden="true">{endIcon}</span>}
        {clearable && <button type="button" className="text-input-clear" aria-label={'Cancella ' + label}
          disabled={disabled || readOnly} onMouseDown={event => event.preventDefault()} onClick={clear}>
          <X aria-hidden="true" />
        </button>}
        {password && <button type="button" aria-label={revealed ? 'Nascondi password' : 'Mostra password'}
          disabled={disabled} onMouseDown={event => event.preventDefault()} onClick={() => setVisible(!visible)}>
          {revealed ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>}
      </div>
    </div>}
  </Field>
}
