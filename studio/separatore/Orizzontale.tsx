import { Separatore } from '../../src/components/Separatore'

export function Esempio() {
  return (
    <div style={{ display: 'grid', gap: 'var(--dimensions-spacing-16)' }}>
      <div>
        <strong className="type-ui-label-l">Al palato</strong>
        <p>Prima il pompelmo rosa, poi una nota amara di genziana.</p>
      </div>
      <Separatore decorative={false} />
      <div>
        <strong className="type-ui-label-l">Nel bicchiere</strong>
        <p>Un cubo di ghiaccio e una scorza di limone.</p>
      </div>
    </div>
  )
}
