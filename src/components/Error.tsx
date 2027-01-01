import type { ReactElement, ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Collapse, CollapseItem } from './Collapse'
import { IconCircle } from './IconCircle'
import '../styles/materials.css'
import './Error.css'

type MessageProps = {
  variant?: 'inline'
  label?: string | false
  size?: 'small' | 'medium' | 'large'
} & (
  | { children: ReactNode, error?: never }
  | { error: { message: string, id?: string }, children?: ReactNode }
)

export type ErrorProps = MessageProps | {
  variant: 'card'
  title: string
  description: string
  heading?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  children?: ReactElement
}

export function Error(props: ErrorProps) {
  if (props.variant === 'card') {
    const { heading: Heading = 'h2', title, description, children } = props
    return (
      <div className="loruni-error material-base" data-variant="card">
        <IconCircle icon={CircleAlert} size="large" variant="error" enter />
        <Heading className="error-title">{title}</Heading>
        <p>{description}</p>
        {children && <div className="error-action">{children}</div>}
      </div>
    )
  }

  const { label = 'Errore', size = 'medium', error, children } = props
  return (
    <div className="loruni-error" data-size={size}>
      <CircleAlert className="motion-scale" aria-hidden="true" />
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
