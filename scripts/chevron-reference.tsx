import { createRoot } from 'react-dom/client'
import { useId, useState } from 'react'
import { ActionButton } from '../src/components/ActionButton'
import { CollapsePanel } from '../src/components/Collapse'

const sizes = ['small', 'medium', 'large'] as const
const variants = ['primary', 'secondary', 'outline', 'ghost'] as const

export function ChevronReference() {
  const prefix = useId()
  const [open, setOpen] = useState<string>()
  const samples = sizes.flatMap((size, row) => variants.map(variant => ({
    id: prefix + '-' + size + '-' + variant, size, variant, label: variant + ' · ' + 'SML'[row],
  })))

  return <div className="loruni-collapse">
    <div className="example-row">
      {samples.map(({ id, size, variant, label }) =>
        <ActionButton key={id} action="chevron" direction={size === 'small' ? 'down' : 'right'}
          size={size} variant={variant} aria-label={'Dettagli ' + label} aria-controls={id}
          expanded={open === id} onExpandedChange={expanded => setOpen(expanded ? id : undefined)} />
      )}
    </div>
    {samples.map(({ id, size, variant, label }) =>
      <CollapsePanel key={id} id={id} expanded={open === id} aria-label={label}>
        <code>size="{size}" variant="{variant}"</code>
      </CollapsePanel>
    )}
  </div>
}

createRoot(document.getElementById('root')!).render(<ChevronReference />)
