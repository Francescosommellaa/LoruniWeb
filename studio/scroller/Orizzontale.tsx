import { Scroller } from '../../src/components/Scroller'

export function Esempio() {
  return (
    <Scroller direction="horizontal" aria-label="Tonalità Vermilion">
      {[100, 200, 300, 400, 500].map(tone =>
        <div key={tone} className="type-ui-label-l" style={{
          width: '12rem', maxWidth: '80%', padding: 'var(--dimensions-spacing-16)',
          paddingTop: 'var(--dimensions-spacing-80)', borderRadius: 'var(--dimensions-radius-m)',
          background: `var(--colori-base-vermilion-${tone})`, color: 'var(--colori-base-neutral-950)',
        }}>{tone}</div>)}
    </Scroller>
  )
}
