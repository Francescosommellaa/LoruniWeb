import { RangeSlider } from '../../src/components/RangeSlider'

const percent = (n: number) => n + '%'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <RangeSlider label="Luminosità" surface={surface} defaultValue={[50, 50]} formatValue={percent}
      description="Trascina verso sinistra per abbassare il minimo o verso destra per alzare il massimo." />
}
