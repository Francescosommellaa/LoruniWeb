import { Skeleton } from '../../src/components/Skeleton'

export function Esempio({ loading }: { loading: boolean }) {
  return (
    <div aria-busy={loading} aria-live="polite"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dimensions-spacing-8)' }}>
      {['Gin', 'Bergamotto', 'Rosmarino'].map(name => (
        <Skeleton key={name} loading={loading} shape="pill">
          <span className="type-ui-label-m" style={{
            display: 'block', borderRadius: 'inherit', background: 'var(--material-stroke)',
            padding: 'var(--dimensions-spacing-8) var(--dimensions-spacing-16)',
          }}>{name}</span>
        </Skeleton>
      ))}
    </div>
  )
}
