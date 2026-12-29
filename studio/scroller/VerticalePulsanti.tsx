import { Scroller } from '../../src/components/Scroller'

const passi = ['Raffredda il bicchiere', 'Pesta la salvia', 'Spremi il lime',
  'Aggiungi il ghiaccio', 'Versa la soda', 'Mescola delicatamente', 'Guarnisci con la scorza']

export function Esempio() {
  return (
    <Scroller buttons aria-label="Preparazione">
      {passi.map((step, index) =>
        <div key={step} className="material-base type-ui-body-m" style={{
          display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-12)',
          padding: 'var(--dimensions-spacing-12)',
        }}>
          <span className="type-brand-editorial-s" style={{ flex: 'none', whiteSpace: 'nowrap' }}>0{index + 1}</span>
          {step}
        </div>)}
    </Scroller>
  )
}
