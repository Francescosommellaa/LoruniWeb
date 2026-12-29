import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <>
      <Tooltip delay={0} trigger={<Button variant="secondary">Agrumato</Button>}>Pompelmo e lime</Tooltip>
      <Tooltip delay={0} trigger={<Button variant="secondary">Erbaceo</Button>}>Salvia e rosmarino</Tooltip>
      <Tooltip delay={0} trigger={<Button variant="secondary">Speziato</Button>}>Zenzero e cardamomo</Tooltip>
    </>
  )
}
