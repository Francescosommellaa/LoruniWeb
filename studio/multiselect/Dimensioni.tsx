import { MultiSelect } from '../../src/components/MultiSelect'
import { choices, ice, ingredientChoices } from '../drink-options'

const fruit = ingredientChoices('Café')
const ingredients = Array.from({ length: 300 }, (_, index) => {
  const name = fruit[index % fruit.length].label
  return { value: String(index + 1), label: name + ' · Lotto ' + (Math.floor(index / fruit.length) + 1) }
})
const initial = ingredients.slice(0, 250).map(item => item.value)

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <MultiSelect surface={surface} size="compact" label="Ghiaccio" fullWidth={false}
      defaultValue={['Cubetti', 'Tritato', 'Senza']} options={ice} autoComplete={false} showSelectedFilter={false}
      selectAll clearable />
    <MultiSelect surface={surface} size="default" label="Frutta" options={choices('Arancia', 'Lime', 'Mela')} />
    <MultiSelect surface={surface} label="Erbe" options={choices('Salvia', 'Menta', 'Timo')} />
    <MultiSelect surface={surface} size="large" label="Ingredienti" options={ingredients}
      defaultValue={initial} placeholder="Cerca un lotto" clearable selectAll
      description="250 lotti già scelti su 300. Cerca «cafe» o scorri fino in fondo." />
  </>
}
