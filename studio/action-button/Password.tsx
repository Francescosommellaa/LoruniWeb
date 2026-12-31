import { useId, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return <div className="action-bar">
    <input id={id} type={visible ? 'text' : 'password'} aria-label="Password di esempio"
      readOnly autoComplete="off" defaultValue="Luna-24"
      style={{ minWidth: 0, padding: 0, border: 0, background: 'transparent', color: 'inherit', font: 'inherit' }} />
    <ActionButton action="password" variant="outline" aria-controls={id}
      visible={visible} onVisibilityChange={setVisible} />
  </div>
}
