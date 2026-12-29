import { useId, useState } from 'react'
import { scrollPage } from '../../src/components/action-scroll'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  const id = useId()
  const [index, setIndex] = useState(0)
  const names = ['Luna', 'Alba', 'Tramonto', 'Eclissi']
  return <div className="action-bar">
    <ActionButton action="left" variant="outline" aria-label="Scorri a sinistra"
      aria-controls={id} page={index} onPageChange={setIndex} aria-disabled={index === 0} />
    <div id={id} tabIndex={0} role="region" aria-label="Selezione di cocktail"
      style={{
        display: 'flex', flex: 1, alignItems: 'center', minHeight: 'var(--dimensions-control-height-touch)',
        overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none', scrollSnapType: 'x mandatory',
      }}
      onScrollEnd={({ currentTarget: area }) => setIndex(scrollPage(area))}>
      {names.map(name =>
        <span key={name} className="type-brand-editorial-m"
          style={{ flex: '0 0 100%', scrollSnapAlign: 'start', textAlign: 'center' }}>{name}</span>
      )}
    </div>
    <ActionButton action="right" variant="outline" aria-label="Scorri a destra"
      aria-controls={id} page={index} onPageChange={setIndex} aria-disabled={index === names.length - 1} />
  </div>
}
