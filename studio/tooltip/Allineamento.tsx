import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <>
      <Tooltip trigger={<Button variant="outline">Aperitivo</Button>}>
        Primo assaggio della serata
      </Tooltip>
      <Tooltip trigger={<Button variant="outline">Cena</Button>}>
        Un sorso tra due portate
      </Tooltip>
      <Tooltip trigger={<Button variant="outline">Dopocena</Button>}>
        Ultimo sorso dopo il dolce
      </Tooltip>
    </>
  )
}
