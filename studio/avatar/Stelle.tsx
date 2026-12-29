import { Star } from 'lucide-react'

export function Stelle() {
  const size = 'var(--dimensions-icon-s)'

  return (
    <span role="img" aria-label="5 stelle su 5" style={{
      display: 'inline-flex', gap: 'var(--dimensions-spacing-2)',
      color: 'var(--colori-semantici-brand-accent)',
    }}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} aria-hidden="true" fill="currentColor" style={{ width: size, height: size }} />
      ))}
    </span>
  )
}
