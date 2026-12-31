import { Misura } from '../../src/components/Misura'

export function Esempio() {
  return <div className="misura-row misura-pie-steps">
    {[0, 25, 50, 75, 100].map(value =>
      <span className="misura-inline" key={value}>
        <Misura variant="pie" value={value} />
        {value}%
      </span>
    )}
  </div>
}
