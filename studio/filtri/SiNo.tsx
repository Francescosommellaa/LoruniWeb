import { Filters } from '../../src/components/Filters'

export function Esempio() {
  return <Filters filters={[
    { key: 'analcolico', label: 'Senza alcol', boolean: true,
      description: 'Mostra solo i cocktail analcolici.' },
  ]} />
}
