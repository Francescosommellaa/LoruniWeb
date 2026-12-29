import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <>
      <Fieldset legend="Al bicchiere" surface={surface}>
        <Checkbox label="Ghiaccio" surface={surface} defaultChecked />
        <Checkbox label="Sale sul bordo" surface={surface} />
      </Fieldset>
      <Fieldset legend="A parte" surface={surface}>
        <Checkbox label="Acqua naturale" surface={surface} />
        <Checkbox label="Acqua frizzante" surface={surface} />
      </Fieldset>
    </>
  )
}
