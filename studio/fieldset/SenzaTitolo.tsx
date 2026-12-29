import { Checkbox } from '../../src/components/Checkbox'
import { Fieldset } from '../../src/components/Fieldset'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return (
    <Fieldset aria-label="Filtri della carta" surface={surface}
      description="Mostra solo i cocktail che rispettano questi filtri.">
      <Checkbox label="Analcolici" surface={surface} />
      <Checkbox label="Senza agrumi" surface={surface} />
    </Fieldset>
  )
}
