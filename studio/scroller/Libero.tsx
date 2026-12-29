import { Scroller } from '../../src/components/Scroller'

const steps = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]

export function Esempio() {
  return (
    <Scroller direction="free" aria-label="Scala delle spaziature">
      {steps.map(size =>
        <div key={size} className="material-base type-ui-label-m" style={{
          display: 'flex', alignItems: 'center', padding: 'var(--dimensions-spacing-12)',
          gap: 'var(--dimensions-spacing-16)', minWidth: '62rem',
        }}>
          <span style={{ width: '4rem' }}>{size} px</span>
          {steps.map(n =>
            <span key={n} aria-hidden="true" style={{
              width: `var(--dimensions-spacing-${size})`, height: 'var(--dimensions-spacing-16)',
              background: 'var(--colori-base-vermilion-500)', borderRadius: 'var(--dimensions-radius-xs)',
            }} />)}
        </div>)}
    </Scroller>
  )
}
