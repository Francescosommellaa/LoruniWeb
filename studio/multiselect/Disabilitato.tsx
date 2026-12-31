import { MultiSelect } from '../../src/components/MultiSelect'
import { ingredientChoices } from '../drink-options'

const fruit = ingredientChoices('Café')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <MultiSelect surface={surface} size="compact" label="Guarnizioni" defaultValue={['Menta']} options={fruit} disabled />
    <div data-example="disabled"><Campione surface={surface} /></div>
  </>
}

export function Campione({ surface = 'light', disabled = true }: { surface?: 'light' | 'dark', disabled?: boolean }) {
  return <MultiSelect surface={surface} disabled={disabled} label="Aromi" defaultValue={['Menta', 'Lime']} options={fruit} />
}
