import { RangeSlider } from '../../src/components/RangeSlider'

const percent = (n: number) => n + '%'
const sizes = [['compact', [0, 40]], ['default', [25, 75]], ['touch', [60, 100]], ['large', [0, 100]]] as const

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  return <div className="slider-sizes">
    {sizes.map(([size, range]) => <RangeSlider key={size} size={size} surface={surface}
      label={size[0].toUpperCase() + size.slice(1)} defaultValue={range} formatValue={percent} />)}
  </div>
}
