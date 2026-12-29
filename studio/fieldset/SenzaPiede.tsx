import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Fieldset legend="Guarnizioni" surface={surface}>
      <Checkbox label="Scorza di limone" surface={surface} defaultChecked />
      <Checkbox label="Menta fresca" surface={surface} />
      <Checkbox label="Zenzero candito" surface={surface} disabled description="Esaurito" />
    </Fieldset>
  )
}
