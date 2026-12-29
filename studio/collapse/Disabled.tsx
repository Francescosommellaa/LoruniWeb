import { Clock, MapPin } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'

export function Esempio() {
  return (
    <>
      <Collapse>
        <CollapseItem value="oggi" title="Orari" icon={Clock}>
          Consulta il turno di oggi.
        </CollapseItem>
        <CollapseItem value="domani" title="Orari" icon={Clock} disabled>
          Turno da definire.
        </CollapseItem>
      </Collapse>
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
