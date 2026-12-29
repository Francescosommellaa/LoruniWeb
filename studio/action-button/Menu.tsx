import { useId, useRef, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'
import { Button } from '../../src/components/Button'
import { CollapsePanel } from '../../src/components/Collapse'

export function Esempio() {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  function close() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  return <div className="loruni-collapse" onKeyDown={event => {
    if (open && event.key === 'Escape') close()
  }}>
    <div className="action-bar">
      <ActionButton action="menu" variant="outline" ref={trigger} aria-label="Menu della carta"
        aria-controls={id} expanded={open} onExpandedChange={setOpen} />
    </div>
    <CollapsePanel id={id} expanded={open} aria-label="Sezioni della carta">
      <div className="action-choices">
        {['Aperitivi', 'Analcolici', 'Dopo cena'].map(name =>
          <Button key={name} variant={title === name ? 'primary' : 'secondary'} aria-pressed={title === name}
            onClick={() => { setTitle(name); close() }}>{name}</Button>
        )}
      </div>
    </CollapsePanel>
  </div>
}
