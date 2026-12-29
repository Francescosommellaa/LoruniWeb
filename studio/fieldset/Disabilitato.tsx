import { Button } from '../../src/components/Button'
import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Fieldset legend="Carta dei cocktail" surface={surface} disabled
      description="Scegli quali dettagli mostrare sotto il nome di ogni cocktail."
      actions={<Button variant="primary">Salva</Button>}>
      <Checkbox label="Ingredienti" name="ingredienti" surface={surface} defaultChecked />
      <Checkbox label="Note di degustazione" name="note" surface={surface} />
    </Fieldset>
  )
}
