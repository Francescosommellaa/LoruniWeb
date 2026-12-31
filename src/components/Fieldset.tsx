import { useContext, useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { CircleAlert, TriangleAlert } from 'lucide-react'
import { FieldsetDisabled } from './control-contract'
import '../styles/materials.css'
import './Fieldset.css'

type GroupName =
  | { legend: string, 'aria-label'?: never }
  | { legend?: never, 'aria-label': string }

export type FieldsetProps = GroupName & Pick<ComponentPropsWithRef<'fieldset'>,
  'id' | 'ref' | 'name' | 'form' | 'disabled' | 'aria-describedby' | 'children'> & {
  surface?: 'light' | 'dark'
  description?: ReactNode
  note?: ReactNode
  actions?: ReactNode
  message?: { tone: 'error' | 'warning', text: string }
}

export function Fieldset({
  legend, surface = 'light', description, note, actions, message, children,
  'aria-describedby': describedBy, ...props
}: FieldsetProps) {
  const id = useId()
  const disabled = useContext(FieldsetDisabled) || !!props.disabled
  const invalid = message?.tone === 'error'
  const Icon = invalid ? CircleAlert : TriangleAlert
  const descriptions = [describedBy, description && id + '-description', message && id + '-message',
    note && id + '-note'].filter(Boolean).join(' ')

  return (
    <FieldsetDisabled value={disabled}>
      <fieldset {...props} className="loruni-fieldset material-medium" data-surface={surface}
        aria-describedby={descriptions || undefined} aria-invalid={invalid || undefined}>
        {legend && <legend>{legend}</legend>}
        <div className="fieldset-body">
          {description && <div id={id + '-description'} className="fieldset-description">{description}</div>}
          {children}
          <div id={id + '-message'} className="fieldset-message" data-tone={message?.tone}
            role="status" aria-atomic="true">
            {message && <><Icon aria-hidden="true" />{message.text}</>}
          </div>
        </div>
        {(note || actions) && <div className="fieldset-footer">
          {note && <div id={id + '-note'} className="fieldset-note">{note}</div>}
          {actions && <div className="fieldset-actions">{actions}</div>}
        </div>}
      </fieldset>
    </FieldsetDisabled>
  )
}
