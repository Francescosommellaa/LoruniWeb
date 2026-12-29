import { Skeleton } from '../../src/components/Skeleton'

const samples = [
  ['pill', 'Capsula', 'linear-1'],
  ['rounded', 'Arrotondato', 'radial-1'],
  ['squared', 'Quadrato', 'linear-2'],
] as const

export function Esempio({ loading }: { loading: boolean }) {
  const size = 'var(--dimensions-spacing-64)'
  return (
    <div aria-busy={loading} aria-live="polite"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--dimensions-spacing-16)' }}>
      {samples.map(([shape, label, gradient]) => (
        <div key={shape} className="type-ui-label-s" style={{
          display: 'grid', justifyItems: 'center', gap: 'var(--dimensions-spacing-8)',
        }}>
          <Skeleton shape={shape} width={size} height={size} loading={loading}>
            <span role="img" aria-label={'Gradiente ' + gradient}
              style={{ display: 'block', height: '100%', borderRadius: 'inherit',
              background: `var(--gradient-gradients-${gradient})` }} />
          </Skeleton>
          {label}
        </div>
      ))}
    </div>
  )
}
