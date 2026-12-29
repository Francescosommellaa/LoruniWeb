import { Separatore } from '../../src/components/Separatore'

export function Esempio() {
  const padding = 'var(--dimensions-spacing-16)'
  return (
    <div className="material-base">
      <div className="type-ui-label-l" style={{ padding }}>Luna</div>
      <Separatore />
      <div style={{ padding }}>Bergamotto, salvia e soda.</div>
    </div>
  )
}
