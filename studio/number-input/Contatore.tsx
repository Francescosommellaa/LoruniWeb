import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} mode="contatore" size="small" label="Tavoli" required min={1} max={8} defaultValue={1} />
    <NumberInput surface={surface} mode="contatore" size="medium" label="Sedie" required min={0} max={12} defaultValue={6} />
    <NumberInput surface={surface} mode="contatore" label="Vassoi" required min={0} max={4} defaultValue={4} />
  </>
}
