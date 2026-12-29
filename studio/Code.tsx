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

function highlightCss(source: string) {
  const tokens = /(:root|--[\w-]+|#[\da-f]+|[\d.]+(?:deg|%)?|[\w-]+(?=\())/gi
  return source.split(/(  --[\w-]+:[^;]+;)/g).map((block, i) => {
    const parts = block.split(tokens)
    const content = parts.map((part, index) => {
      if (index % 2 === 0) return part
      let kind = 'function'
      if (part === ':root') kind = 'keyword'
      else if (part.startsWith('--')) kind = parts[index + 1].startsWith(':') ? 'prop' : 'tag'
      else if (part.startsWith('#')) kind = 'string'
      else if (/^\d/.test(part)) kind = 'value'
      return <span key={index} data-syntax={kind}>{part}</span>
    })
    return i % 2 ? <span key={i} className="variable">{content}</span> : content
  })
}

type CodeProps = { title: string, code: string, language?: 'tsx' | 'css' }

export function Code({ title, code, language = 'tsx' }: CodeProps) {
  const file = language === 'css' ? 'design-system.css' : 'src/Esempio.tsx'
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
        <span>{file}</span>
        <Button size="small" variant="outline" icon={<Copy />} iconPosition="only"
          confirmed={result === 'copied'} onClick={copy} aria-label={'Copia codice · ' + title} />
      </div>
      <span className="code-lines" aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</span>
      <pre className="brace" tabIndex={0} role="region" aria-label={file + ' · ' + title}>
        <code data-language={language}>{language === 'css' ? highlightCss(code) : highlight(code)}</code>
      </pre>
    </div>
  )
}
