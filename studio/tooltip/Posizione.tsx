import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <>
      <Tooltip trigger={<Button variant="outline">Limone</Button>}>Solo la scorza</Tooltip>
      <Tooltip trigger={<Button variant="outline">Menta</Button>}>Foglie appena pestate</Tooltip>
      <Tooltip trigger={<Button variant="outline">Sale</Button>}>Un velo sul bordo del bicchiere</Tooltip>
      <Tooltip trigger={<Button variant="outline">Pepe</Button>}>Bacche rosa intere</Tooltip>
    </>
  )
}
