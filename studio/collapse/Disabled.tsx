import { Clock, MapPin } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'

export function Esempio() {
  return (
    <>
      {[false, true].map(disabled => (
        <Collapse key={String(disabled)} size="small" disabled={disabled}>
          <CollapseItem value="sala" title="Sala" icon={MapPin}>
            Tavoli e posti al banco.
          </CollapseItem>
          <CollapseItem value="turno" title="Turno" icon={Clock} disabled>
            Orari da definire.
          </CollapseItem>
        </Collapse>
      ))}
    </>
  )
}
