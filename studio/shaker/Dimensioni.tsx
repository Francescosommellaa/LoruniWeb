import { Shaker } from '../../src/components/Shaker'

export function Esempio() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-24)' }}>
      <Shaker size="small" label="Caricamento piccolo" />
      <Shaker size="medium" label="Caricamento medio" />
      <Shaker size="large" label="Caricamento grande" />
      <Shaker size="xl" label="Caricamento extra grande" />
    </div>
  )
}
