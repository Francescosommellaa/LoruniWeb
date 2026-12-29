import { Scroller } from '../../src/components/Scroller'

const note = [
  ['Bergamotto', 'Agrumato'], ['Salvia', 'Erbaceo'], ['Gelsomino', 'Floreale'],
  ['Ginepro', 'Balsamico'], ['Cacao', 'Tostato'], ['Pepe rosa', 'Speziato'],
]

export function Esempio() {
  return (
    <Scroller aria-label="Note aromatiche">
      {note.map(([name, family]) =>
        <div className="material-base" key={name} style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
          padding: 'var(--dimensions-spacing-16)', gap: 'var(--dimensions-spacing-8)',
        }}>
          <span className="type-ui-label-l">{name}</span>
          <span className="type-ui-body-s">{family}</span>
        </div>)}
    </Scroller>
  )
}
