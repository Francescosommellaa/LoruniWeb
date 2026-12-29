import { useState, type ComponentType } from 'react'
import { Cursor } from '../../src/components/cursor/Cursor'

export type Sample = ComponentType<{ run: (label: string) => void }>

export function Preview({ Example, id }: { Example: Sample, id: string }) {
  const [result, setResult] = useState({ action: '', count: 0 })
  return (
    <Cursor enabled buttonStates>
      <div className="split-demo" data-example={id}>
        <Example run={action => setResult(last => ({ action, count: last.count + 1 }))} />
        <output>{result.count ? result.action + ' · ' + result.count : 'Scegli un’azione'}</output>
      </div>
    </Cursor>
  )
}
