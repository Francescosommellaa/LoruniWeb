import { GlassWater } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'
import { Button } from '../../src/components/Button'
import { useState } from 'react'

export function Esempio() {
  const [dosi, cambia] = useState(1)
  return (
    <div className="dose-comparison">
      {(['small', 'medium'] as const).map(size => (
        <Collapse key={size} size={size} defaultValue="dosi">
          <CollapseItem value="dosi" title={size === 'small' ? 'Piccolo' : 'Medio'} icon={GlassWater}>
            <dl>
              <div><dt>Tè verde</dt><dd>{12 * dosi} cl</dd></div>
              <div><dt>Succo di lime</dt><dd>{2 * dosi} cl</dd></div>
              <div><dt>Foglie di menta</dt><dd>{3 * dosi}</dd></div>
            </dl>
            <div className="dose-actions">
              <span className="sr-only" role="status">{dosi === 1 ? '1 bicchiere' : dosi + ' bicchieri'}</span>
              <Button size="medium" variant="outline" onClick={() => cambia(dosi % 4 + 1)}>
                Cambia dosi
              </Button>
            </div>
          </CollapseItem>
        </Collapse>
      ))}
    </div>
  )
}
