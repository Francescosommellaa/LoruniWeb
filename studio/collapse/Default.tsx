import { Citrus, GlassWater, Snowflake } from 'lucide-react'
import { Collapse, CollapseItem } from '../../src/components/Collapse'

export function Esempio() {
  return (
    <Collapse defaultValue="base">
      <CollapseItem value="base" title="Base" icon={GlassWater}>
        Versa il tè freddo nel bicchiere.
      </CollapseItem>
      <CollapseItem value="agrumi" title="Agrumi" icon={Citrus}>
        Spremi il lime e aggiungi il succo filtrato.
      </CollapseItem>
      <CollapseItem value="ghiaccio" title="Ghiaccio" icon={Snowflake}>
        Riempi il bicchiere di cubetti e mescola.
      </CollapseItem>
    </Collapse>
  )
}
