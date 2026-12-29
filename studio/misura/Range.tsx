import { useId } from 'react'
import { Misura } from '../../src/components/Misura'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const colors = [
    'vermilion-100', 'vermilion-200', 'vermilion-300', 'vermilion-400', 'vermilion-500',
    'earth-100', 'earth-200', 'earth-300', 'earth-400', 'earth-500', 'earth-600',
  ]
  const color = (n: number) => {
    const tone = 'var(--colori-base-' + colors[Math.floor(n / 10)] + ')'
    return surface === 'dark'
      ? 'color-mix(in srgb, ' + tone + ' 65%, var(--colori-semantici-brand-light))'
      : tone
  }
  return <>
    <span id={id}>Intensità della tostatura</span>
    <div className="misura-row">
      {colors.map((tone, index) =>
        <div key={tone} className="misura-sample">
          <Misura size={32} value={index * 10} color={color} surface={surface} aria-labelledby={id} />
          <span>{index * 10}%</span>
        </div>
      )}
    </div>
  </>
}
