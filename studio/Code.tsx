import { useEffect, useState, type ReactNode } from 'react'
import { Copy } from 'lucide-react'
import { Button } from '../src/components/Button'
import './code.css'

// Only decorate the static Studio snippets. Keep unmatched text and whitespace verbatim.
const tokens = /\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[\w-]+\b/g
const keywords = new Set(['import', 'from', 'export', 'type', 'function', 'const', 'return', 'if', 'as', 'default'])

function highlight(source: string) {
  const parts: ReactNode[] = []
  let start = 0
  for (const match of source.matchAll(tokens)) {
    const [word] = match
    const end = match.index + word.length
    let kind
    if (word.startsWith('//')) kind = 'comment'
    else if (/^['"]/.test(word)) kind = word.startsWith('"') ? 'value' : 'string'
    else if (keywords.has(word)) kind = 'keyword'
    else if (/^(?:\d+|true|false)$/.test(word)) kind = 'value'
    else if (source[match.index - 1] === '<' || source.slice(match.index - 2, match.index) === '</') kind = 'tag'
    else if (source[end] === '=') kind = 'prop'
    else if (source[end] === '(') kind = 'function'
    else continue

    parts.push(source.slice(start, match.index), <span key={match.index} data-syntax={kind}>{word}</span>)
    start = end
  }
  parts.push(source.slice(start))
  return parts
}

export function Code({ title, code }: { title: string, code: string }) {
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
    <div className="studio-code">
      <div role="status" className={result === 'manual' ? undefined : 'copy-feedback'}>
        {result === 'manual' ? 'Copia manualmente il codice qui sotto.' : result === 'copied' ? 'Codice copiato' : ''}
      </div>
      <div className="code-actions">
        <span>src/Esempio.tsx</span>
        <Button size="small" variant="outline" icon={<Copy />} iconPosition="only"
          confirmed={result === 'copied'} onClick={copy} aria-label={'Copia codice · ' + title} />
      </div>
      <span className="code-lines" aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</span>
      <pre className="brace" tabIndex={0} role="region" aria-label={'src/Esempio.tsx · ' + title}>
        <code data-language="tsx">{highlight(code)}</code>
      </pre>
    </div>
  )
}
