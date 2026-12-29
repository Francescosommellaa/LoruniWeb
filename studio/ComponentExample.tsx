import { useId, type ReactNode } from 'react'
import './component-example.css'

type ComponentExampleProps = {
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  code: string
  css?: string
}

export function ComponentExample({ title, description, actions, children, code, css }: ComponentExampleProps) {
  const id = useId()
  return (
    <section className="component-example" aria-labelledby={id}>
      <div className="example-heading">
        <h2 id={id}>{title}</h2>
        {actions}
      </div>
      {description && <p>{description}</p>}
      <div className="example-frame">
        {children}
        <details>
          <summary aria-describedby={id}>Mostra codice</summary>
          {css && <div className="example-language">JSX</div>}
          <pre><code data-language="tsx">{code}</code></pre>
          {css && <>
            <div className="example-language">CSS</div>
            <pre><code data-language="css">{css.trim()}</code></pre>
          </>}
        </details>
      </div>
    </section>
  )
}
