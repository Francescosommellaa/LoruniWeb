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
  codeDisclosure?: 'collapse'
}

export function ComponentExample({ id, title, description, actions, children, code, codeDisclosure }: ComponentExampleProps) {
  const source = <Code title={title} code={code} />
  return (
    <section className="component-example" aria-labelledby={id}>
      <div className="example-heading">
        <h2 id={id} tabIndex={-1}>{title}</h2>
        {actions}
      </div>
      {description && <p>{description}</p>}
      <div className="example-frame">
        {children}
        {codeDisclosure === 'collapse' ? (
          <Collapse size="small">
            <CollapseItem value="code" title="Mostra codice" aria-describedby={id}>{source}</CollapseItem>
          </Collapse>
        ) : <details>
          <summary aria-describedby={id}>Mostra codice</summary>
          {source}
        </details>}
      </div>
    </section>
  )
}
