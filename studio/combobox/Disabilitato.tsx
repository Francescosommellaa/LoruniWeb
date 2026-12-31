import { ingredientChoices } from '../drink-options'
import { Combobox } from '../../src/components/Combobox'

const ingredients = ingredientChoices('Sciroppo al café', 'Café')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Combobox surface={surface} size="compact" label="Guarnizione" defaultValue="Menta" options={ingredients} disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <Combobox surface={surface} disabled={disabled} label="Aroma" defaultValue="Menta" options={ingredients} />
}
