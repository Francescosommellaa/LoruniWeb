import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <Input surface={surface} label="Prezzo" prefix="€" placeholder="12,00" inputMode="decimal" rounded />
    <Input surface={surface} label="Quantità" suffix="ml" placeholder="30" inputMode="decimal" rounded />
    <Input surface={surface} label="Durata" suffix="min" placeholder="5" inputMode="numeric"
      rounded dividers={false} />
  </>
}
