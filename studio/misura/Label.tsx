import { useId } from 'react'
import { Misura } from '../../src/components/Misura'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  return <>
    <span id={id}>Riempimento del bicchiere (%)</span>
    <div className="misura-row">
      {([32, 64, 128] as const).map(size =>
        <div key={size} className="misura-pair">
          {[80, 100].map(value =>
            <Misura key={value} showValue size={size} value={value}
              surface={surface} aria-labelledby={id} />
          )}
        </div>
      )}
    </div>
  </>
}
