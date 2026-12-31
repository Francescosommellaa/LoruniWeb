import type { ReactNode } from 'react'
import { Collapse, CollapseItem } from '../src/components/Collapse'
import { Code } from './Code'
import './component-example.css'

type ComponentExampleProps = {
  id: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  code: string
}

export function ComponentExample({ id, title, description, actions, children, code }: ComponentExampleProps) {
  return (
    <section className="component-example" aria-labelledby={id}>
      <div className="example-heading">
        <h2 id={id} tabIndex={-1}>{title}</h2>
        {actions}
      </div>
      {description && <p>{description}</p>}
      <div className="example-frame">
        {children}
        <Collapse size="small">
          <CollapseItem value="code" title="Mostra codice" aria-describedby={id}>
            <Code title={title} code={code} />
          </CollapseItem>
        </Collapse>
      </div>
    </section>
  )
}
