import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <Tooltip trigger={<Button variant="outline">Luna</Button>}>
      <strong>Fresco e floreale</strong><br />
      Sambuco, cetriolo e lime
    </Tooltip>
  )
}
