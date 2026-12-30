import { Slider } from '../../src/components/Slider'

const percent = (n: number) => n + '%'
const sizes = [['compact', 0], ['default', 60], ['touch', 75], ['large', 100]] as const

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <div className="slider-sizes">
    {sizes.map(([size, value]) => <Slider key={size} size={size} surface={surface}
      label={size[0].toUpperCase() + size.slice(1)} defaultValue={value} formatValue={percent} />)}
  </div>
}
