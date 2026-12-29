import { useState } from 'react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'

export function Esempio() {
  const [open, setOpen] = useState<readonly string[]>(['ingredienti'])
  return (
    <Collapse mode="multiple" value={open} onValueChange={setOpen}>
      <CollapseItem value="ingredienti" title="Ingredienti">
        Tè verde, lime, menta e ghiaccio.
      </CollapseItem>
      <CollapseItem value="strumenti" title="Strumenti">
        Un bicchiere alto, uno spremiagrumi e un cucchiaio lungo.
      </CollapseItem>
    </Collapse>
  )
}
