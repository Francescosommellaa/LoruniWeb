import { useId } from 'react'
import { Misura } from '../../src/components/Misura'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const base = surface === 'dark' ? 'var(--colori-semantici-brand-light)' : 'var(--colori-base-neutral-600)'
  const color = (n: number) => {
    const weight = Math.floor(n / 10) * (surface === 'dark' ? 6 : 10)
    return `color-mix(in srgb, var(--colori-semantici-brand-support) ${weight}%, ${base})`
  }
  return <>
    <span id={id}>Intensità della tostatura</span>
    <div className="misura-row">
      {Array.from({ length: 11 }, (_, index) =>
        <div key={index} className="misura-sample">
          <Misura size={32} value={index * 10} color={color} surface={surface} aria-labelledby={id} />
          <span>{index * 10}%</span>
        </div>
      )}
    </div>
  </>
}
