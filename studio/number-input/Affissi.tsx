import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="Tavolo" min={1} prefix="N°" defaultValue={12} placeholder="Es. 4" clearable />
    <NumberInput surface={surface} label="Temperatura" defaultValue={-4.5} suffix="°C" step={0.5} />
    <NumberInput surface={surface} label="Dose di sciroppo" defaultValue={15} min={0}
      suffix="ml" step={5} dividers={false} />
  </>
}
