import { useId, type ReactNode } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { Label } from './Label'
import './Field.css'

export type FieldValidation =
  | { state: 'neutral', reserve?: string }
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
  'aria-describedby': describedBy, children, inline,
}: FieldProps & { inline?: boolean }) {
  const generated = useId()
  const control = id ?? generated
  const hint = helperText && control + '-hint'
  const message = validation && validation.state !== 'neutral' && validation.message
  const reserve = validation?.state === 'neutral' && validation.reserve
  const status = control + '-status'
  const invalid = validation?.state === 'error'
  const Icon = invalid ? CircleAlert : CircleCheck

  const input = children({
    id: control, required, disabled,
    'aria-describedby': [describedBy, hint, message && status].filter(Boolean).join(' ') || undefined,
    'aria-invalid': invalid || undefined,
  })
  const marker = required && <span aria-hidden="true">{inline ? '\u00a0' : ' '}*</span>
  return <div className="loruni-field" data-surface={surface} data-validation={validation?.state}>
    {inline ? <label className="field-label" htmlFor={control}>
      {input}<span>{label}{marker}</span>
    </label> : <>
      <div className="field-label">
        <Label htmlFor={control}>{label}</Label>
        {marker}
      </div>
      {input}
    </>}
    {hint && <div className="field-hint" id={hint}>{helperText}</div>}
    {validation && <div className="field-status" id={status} role="status" aria-atomic="true"
      aria-hidden={reserve ? true : undefined}>
      {(message || reserve) && <><Icon aria-hidden="true" />{message || reserve}</>}
    </div>}
  </div>
}
