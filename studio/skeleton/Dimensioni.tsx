import { Skeleton } from '../../src/components/Skeleton'

export function Esempio({ loading }: { loading: boolean }) {
  const drink = loading ? null : { name: 'Luna', notes: 'Gin, salvia e soda' }
  return (
    <div aria-busy={loading} aria-live="polite"
      style={{ display: 'grid', gap: 'var(--dimensions-spacing-8)' }}>
      <Skeleton width="var(--dimensions-spacing-96)" height="var(--dimensions-control-height-compact)">
        {drink && <span className="type-ui-heading-m">{drink.name}</span>}
      </Skeleton>
      <Skeleton width="12rem" height="1lh">{drink?.notes}</Skeleton>
    </div>
  )
}
