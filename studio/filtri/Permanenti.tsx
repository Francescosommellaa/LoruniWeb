import { Filters } from '../../src/components/Filters'

const gusti = ['Agrumato', 'Erbaceo', 'Speziato'].map(label => ({ label, value: label }))
const formati = ['Corto', 'Lungo'].map(label => ({ label, value: label }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Filters surface={surface} filters={[
    { key: 'formato', label: 'Formato', options: formati, persistent: true, defaultValue: 'Corto' },
    { key: 'gusto', label: 'Gusto', options: gusti, persistent: true },
    { key: 'analcolico', label: 'Senza alcol', boolean: true },
  ]} />
}
