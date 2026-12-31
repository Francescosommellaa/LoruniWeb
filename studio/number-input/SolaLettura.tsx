import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="In sola lettura" readOnly defaultValue={30} suffix="ml" />
    <NumberInput surface={surface} label="Costo unitario" readOnly format="currency"
      defaultValue={1.25} showControls={false} />
  </>
}
