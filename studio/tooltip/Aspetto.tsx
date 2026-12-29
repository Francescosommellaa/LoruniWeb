import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <>
      <Tooltip arrow={false} trigger={<Button variant="outline">Senza punta</Button>}>
        Servito con ghiaccio tritato
      </Tooltip>
      <Tooltip textAlign="start" trigger={<Button variant="outline">Testo a sinistra</Button>}>
        Preparazione a freddo<br />
        Infusione di dodici ore
      </Tooltip>
    </>
  )
}
