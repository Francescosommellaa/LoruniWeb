import { useId, type ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import './Field.css'

export type FieldValidation =
  | { state: 'neutral' }
  | { state: 'error' | 'success', message: string }

type ControlProps = {
  id: string
  required?: boolean
  disabled?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: boolean
}

export type FieldProps = Omit<ControlProps, 'id' | 'aria-invalid'> & {
  id?: string
  label: string
  surface?: 'light' | 'dark'
  helperText?: string
  validation?: FieldValidation
  children: (props: ControlProps) => ReactNode
}

export function Field({
  id, label, surface = 'light', required, disabled, helperText, validation,
  'aria-describedby': describedBy, children,
}: FieldProps) {
  const generated = useId()
  const control = id ?? generated
  const hint = helperText && control + '-hint'
  const message = validation && validation.state !== 'neutral' && validation.message
  const status = control + '-status'
  const invalid = validation?.state === 'error'
  const Icon = invalid ? CircleAlert : CircleCheck

  return <div className="loruni-field" data-surface={surface} data-validation={validation?.state}>
    <div className="field-label">
      <label htmlFor={control}>{label}</label>
      {required && <span aria-hidden="true"> *</span>}
    </div>
    {children({
      id: control, required, disabled,
      'aria-describedby': [describedBy, hint, message && status].filter(Boolean).join(' ') || undefined,
      'aria-invalid': invalid || undefined,
    })}
    {hint && <div className="field-hint" id={hint}>{helperText}</div>}
    {validation && <div className="field-status" id={status} role="status" aria-atomic="true">
      {message && <><Icon aria-hidden="true" />{message}</>}
    </div>}
  </div>
}
