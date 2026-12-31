import { choices, ingredientChoices } from '../drink-options'
import { Combobox } from '../../src/components/Combobox'

const suppliers = choices(
  'Acque Alpine', 'Arco Frutta', 'Bottega del Gusto', 'Caffè del Borgo', 'Cantina Alta', 'Casa Agrumi',
  'Cuore Verde', 'Distilleria del Lago', 'Emporio Sud', 'Fonte Chiara', 'Frutta Viva', 'Ghiaccio Blu',
  'Isola Spezie', 'La Dispensa', 'Mare e Terra', 'Orto Fresco', 'Radici', 'Terra Rossa', 'Vigne Alte', 'Zagara',
)
const ingredients = ingredientChoices('Sciroppo al café', 'Café')

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Combobox surface={surface} size="compact" label="Fornitore" fullWidth={false}
      defaultValue="Cuore Verde" options={suppliers} placeholder="Cerca per nome" autoComplete={false} />
    <Combobox surface={surface} size="default" label="Frutta" options={choices('Arancia', 'Lime', 'Mela')} />
    <Combobox surface={surface} label="Erbe" options={choices('Salvia', 'Menta', 'Timo')} />
    <Combobox surface={surface} size="large" label="Ingredienti" options={ingredients}
      placeholder="Cerca per nome" clearable description="Prova «cafe» oppure scorri la lista." />
  </>
}
