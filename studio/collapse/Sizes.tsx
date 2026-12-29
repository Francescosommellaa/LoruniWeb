import { Collapse, CollapseItem } from '../../src/components/Collapse'
import { Button } from '../../src/components/Button'
import { useState } from 'react'

export function Esempio() {
  const [dosi, cambia] = useState(1)
  return (
    <>
      {(['small', 'medium'] as const).map(size => (
        <Collapse key={size} size={size} defaultValue="dosi">
          <CollapseItem value="dosi" title={size === 'small' ? 'Piccolo' : 'Medio'}>
            <Button size="medium" variant="outline" onClick={() => cambia(dosi % 4 + 1)}>
              {'Dosi · ' + dosi}
            </Button>
          </CollapseItem>
        </Collapse>
      ))}
    </>
  )
}
