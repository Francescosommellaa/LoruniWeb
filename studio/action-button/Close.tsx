import { useLayoutEffect, useRef, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'
import { Button } from '../../src/components/Button'

export function Esempio() {
  const [removed, setRemoved] = useState<boolean>()
  const control = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (removed !== undefined) control.current?.focus({ preventScroll: true })
  }, [removed])

  return <div className="action-bar">
    <output>{removed ? 'Luna rimossa' : 'Luna'}</output>
    {removed
      ? <Button ref={control} variant="secondary" onClick={() => setRemoved(false)}>Ripristina</Button>
      : <ActionButton action="remove" ref={control} variant="outline" aria-label="Rimuovi Luna"
          onRemove={() => setRemoved(true)} />}
  </div>
}
