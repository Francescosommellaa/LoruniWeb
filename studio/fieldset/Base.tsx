import { useState } from 'react'
import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [salvato, salva] = useState(false)
  return (
    <Fieldset legend="Carta dei cocktail" surface={surface}
      description="Scegli quali dettagli mostrare sotto il nome di ogni cocktail."
      note={<span role="status">{salvato ? 'Modifiche salvate.' : 'Solo in questa anteprima.'}</span>}
      actions={<Button confirmed={salvato} onClick={() => salva(true)}>Salva</Button>}>
      <Checkbox label="Ingredienti" name="ingredienti" surface={surface} defaultChecked
        onCheckedChange={() => salva(false)} />
      <Checkbox label="Note di degustazione" name="note" surface={surface}
        onCheckedChange={() => salva(false)} />
    </Fieldset>
  )
}
