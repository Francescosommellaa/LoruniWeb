import { Slider } from '../../src/components/Slider'

const percent = (n: number) => n + '%'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <Slider label="Luce ambiente" surface={surface} step="any" defaultValue={65}
      showValue={false} fullWidth={false} formatValue={n => percent(Math.round(n))} />
}
