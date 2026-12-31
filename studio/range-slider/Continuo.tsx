import { RangeSlider } from '../../src/components/RangeSlider'

const percent = (n: number) => n + '%'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <RangeSlider label="Luce ambiente" surface={surface} step="any" defaultValue={[20, 80]}
      showValue={false} fullWidth={false} formatValue={n => percent(Math.round(n))} />
}
