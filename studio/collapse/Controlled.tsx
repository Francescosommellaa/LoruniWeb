import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'
import { Button } from '../../src/components/Button'

export function Esempio() {
  const [value, setValue] = useState<string | null>(null)
  return (
    <Collapse value={value} onValueChange={setValue}>
      <CollapseItem value="menta" title="Guarnizione" icon={Leaf}>
        <p>Adagia un ciuffo di menta sul ghiaccio.</p>
        <Button size="small" variant="ghost" onClick={() => setValue(null)}>
          Chiudi
        </Button>
      </CollapseItem>
    </Collapse>
  )
}
