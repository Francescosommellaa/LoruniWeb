import { Scroller } from '../../src/components/Scroller'

const nomi = ['Alba', 'Luce', 'Meriggio', 'Tramonto', 'Vespro', 'Luna', 'Eclissi']

export function Esempio() {
  return (
    <Scroller direction="horizontal" buttons aria-label="Cocktail">
      {nomi.map((name, index) =>
        <div key={name} className="type-brand-editorial-s" style={{
          width: '13rem', maxWidth: '85%', paddingBlock: 'var(--dimensions-spacing-48)',
          borderRadius: 'var(--dimensions-radius-m)', textAlign: 'center',
          background: `var(--colori-base-earth-${(index + 2) * 100})`,
          color: 'var(--colori-base-neutral-50)',
        }}>{name}</div>)}
    </Scroller>
  )
}
