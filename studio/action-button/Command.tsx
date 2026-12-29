import { useState } from 'react'
import { Copy } from 'lucide-react'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  const [copies, setCopies] = useState(0)

  return <div className="action-bar">
    <output className="sr-only">{copies ? 'Luna · copia ' + copies : ''}</output>
    <ActionButton action="command" variant="outline" icon={<Copy />}
      aria-label="Duplica la ricetta di Luna" onAction={() => setCopies(n => n + 1)} />
  </div>
}
