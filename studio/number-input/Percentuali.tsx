import { NumberInput } from '../../src/components/NumberInput'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <>
    <NumberInput surface={surface} label="Gradazione" format="percent" defaultValue={12.5}
      min={0} max={100} step={0.5} precision={1} />
    <NumberInput surface={surface} label="Sconto" format="percent" defaultValue={10}
      min={0} max={100} step={5} />
  </>
}
