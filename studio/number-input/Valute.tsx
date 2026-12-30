import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="Euro" format="currency" currency="EUR"
      defaultValue={12.5} min={0} step={0.01} />
    <NumberInput surface={surface} label="Dollari" format="currency" currency="USD" locale="en-US"
      defaultValue={1234.56} min={0} step={0.01} showControls={false} />
  </>
}
