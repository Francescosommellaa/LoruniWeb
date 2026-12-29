import { useId } from 'react'
import { Misura } from '../../src/components/Misura'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const levels = [
    { value: 14, label: 'Scarsa' },
    { value: 34, label: 'Media' },
    { value: 68, label: 'Buona' },
  ]
  return <>
    <span id={id}>Scorta di ghiaccio</span>
    <div className="misura-row">
      {levels.map(({ value, label }) =>
        <div className="misura-sample" key={value}>
          <Misura size={32} value={value} surface={surface} aria-labelledby={id} />
          <span>{label} · {value}%</span>
        </div>
      )}
    </div>
  </>
}
