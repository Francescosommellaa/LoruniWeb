import type { ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Collapse, CollapseItem } from './Collapse'
import './Error.css'

export type ErrorProps = {
  label?: string | false
  size?: 'small' | 'medium' | 'large'
} & (
  | { children: ReactNode, error?: never }
  | { error: { message: string, id?: string }, children?: ReactNode }
)

export function Error({ label = 'Errore', size = 'medium', error, children }: ErrorProps) {
  return (
    <div className="loruni-error" data-size={size}>
      <CircleAlert aria-hidden="true" />
      <div>
        {label && <><strong>{label}</strong>{' · '}</>}
        {error?.message}{error && children != null && ' '}{children}
        {error?.id && (
          <Collapse key={error.id} size="small">
            <CollapseItem title="Riferimento richiesta" value="reference">
              <code>{error.id}</code>
            </CollapseItem>
          </Collapse>
        )}
      </div>
    </div>
  )
}
