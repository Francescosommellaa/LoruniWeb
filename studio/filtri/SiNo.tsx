import { Filters } from '../../src/components/Filters'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Filters surface={surface} filters={[
    { key: 'analcolico', label: 'Senza alcol', boolean: true,
      description: 'Mostra solo i cocktail analcolici.' },
  ]} />
}
