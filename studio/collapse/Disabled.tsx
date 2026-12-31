import { Clock, MapPin } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'

export function Esempio() {
  return (
    <>
      <Collapse>
        <CollapseItem value="orari" title="Orari" icon={Clock} disabled>
          Turno da definire.
        </CollapseItem>
      </Collapse>
      <Collapse size="small" disabled>
        <CollapseItem value="sala" title="Sala" icon={MapPin}>
          Tavoli e posti al banco.
        </CollapseItem>
        <CollapseItem value="turno" title="Turno" icon={Clock}>
          Orari da definire.
        </CollapseItem>
      </Collapse>
    </>
  )
}
