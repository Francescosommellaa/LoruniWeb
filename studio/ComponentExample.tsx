import { useEffect, useState, type ReactNode } from 'react'
import { Copy } from 'lucide-react'
import { Button } from '../src/components/Button'
import './component-example.css'

type ComponentExampleProps = {
  id: string
  title: string
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  code: string
}

function ExampleCode({ title, code, id }: Pick<ComponentExampleProps, 'title' | 'code' | 'id'>) {
  const [result, setResult] = useState<'copied' | 'manual'>()
  useEffect(() => {
    if (!result) return
    const timer = window.setTimeout(() => setResult(undefined), result === 'copied' ? 900 : 5000)
    return () => window.clearTimeout(timer)
  }, [result])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setResult('copied')
    } catch {
      setResult('manual')
    }
  }

  return (
    <details>
      <summary aria-describedby={id}>Mostra codice</summary>
      <div className="example-code-actions">
        <span>src/Esempio.tsx</span>
        <Button size="small" variant="ghost" prefixIcon={<Copy />} confirmed={result === 'copied'}
          onClick={copy} aria-label={'Copia codice · ' + title}>Copia</Button>
      </div>
      <div role="status" className={result === 'copied' ? 'copy-feedback' : undefined}>
        {result === 'manual' ? 'Copia manualmente il codice qui sotto.' : result === 'copied' ? 'Codice copiato' : ''}
      </div>
      <pre><code data-language="tsx">{code}</code></pre>
    </details>
  )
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
        <ExampleCode id={id} title={title} code={code} />
      </div>
    </section>
  )
}
