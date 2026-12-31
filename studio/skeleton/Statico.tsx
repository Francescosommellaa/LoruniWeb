import { Skeleton } from '../../src/components/Skeleton'

export function Esempio({ loading }: { loading: boolean }) {
  return (
    <div aria-busy={loading} aria-live="polite"
      style={{ display: 'grid', gap: 'var(--dimensions-spacing-8)' }}>
      {['Salvia e limone', 'Menta e lime', 'Timo e pompelmo rosa'].map(name => (
        <Skeleton key={name} loading={loading} animated={false}>{name}</Skeleton>
      ))}
    </div>
  )
}
