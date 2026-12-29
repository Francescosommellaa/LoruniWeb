import { useId, useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'
import { CollapsePanel } from '../../src/components/Collapse'

export function Esempio() {
  const id = useId()
  const [open, setOpen] = useState(false)

  return <div className="loruni-collapse">
    <div className="action-bar">
      <span>Luna</span>
      <ActionButton action="chevron" variant="outline" aria-label="Ingredienti di Luna"
        aria-controls={id} expanded={open} onExpandedChange={setOpen} />
    </div>
    <CollapsePanel id={id} expanded={open} aria-label="Ingredienti di Luna">
      Gin, bergamotto e timo.
    </CollapsePanel>
  </div>
}
