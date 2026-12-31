import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  return (
    <>
      <Tooltip variant="success" trigger={<Button variant="outline">Salvata</Button>}>
        La ricetta è nei preferiti
      </Tooltip>
      <Tooltip variant="warning" trigger={<Button variant="outline">In bozza</Button>}>
        Manca la quantità di lime
      </Tooltip>
      <Tooltip variant="error" trigger={<Button variant="outline">Errore</Button>}>
        Impossibile salvare la ricetta
      </Tooltip>
    </>
  )
}
