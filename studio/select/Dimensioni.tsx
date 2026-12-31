import { choices } from '../drink-options'
import { Select } from '../../src/components/Select'

const rates = choices('4%', '5%', '10%', '22%')
const slots = choices(
  '17:00', '17:30 · Preparazione del banco prima dell’apertura',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
  '23:00', '23:30', '00:00', '00:30', '01:00', '01:30',
)

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Select surface={surface} size="compact" label="Aliquota IVA" fullWidth={false}
      defaultValue="10%" options={rates} />
    <Select surface={surface} size="default" label="Servizio" options={choices('Banco', 'Tavolo')} />
    <Select surface={surface} label="Sala" options={choices('Interno', 'Terrazza')} />
    <Select surface={surface} size="large" label="Fascia oraria" options={slots}
      placeholder="Scegli un orario" clearable />
  </>
}
