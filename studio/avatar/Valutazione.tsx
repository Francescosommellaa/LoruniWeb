import { Avatar } from '../../src/components/Avatar'
import { Stelle } from './Stelle'

type Foto = { elena: string, marco: string, sara: string, andrea: string }

export function Esempio({ foto }: { foto: Foto }) {
  const profili = [
    { nome: 'Elena Mori', src: foto.elena },
    { nome: 'Marco Sala', src: foto.marco },
    { nome: 'Sara Costa', src: foto.sara },
    { nome: 'Andrea Riva', src: foto.andrea },
  ]

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--dimensions-spacing-16)' }}>
      <span aria-hidden="true" style={{ display: 'flex' }}>
        {profili.map(({ nome, src }, i) => (
          <span key={nome} style={{
            display: 'flex', position: 'relative',
            marginInlineStart: i ? 'calc(-1 * var(--dimensions-spacing-12))' : 0,
            borderRadius: 'var(--dimensions-radius-full)',
            boxShadow: '0 0 0 var(--dimensions-border-strong) var(--paper, Canvas)',
          }}>
            <Avatar name={nome} src={src} decorative />
          </span>
        ))}
      </span>
      <div style={{ display: 'grid', flex: '1 1 10rem', gap: 'var(--dimensions-spacing-4)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-8)' }}>
          <span aria-hidden="true" className="type-ui-heading-m">5,0</span>
          <Stelle />
        </span>
        <span className="type-ui-body-m" style={{ textWrap: 'balance' }}>
          <span className="type-ui-label-l">375 persone</span> hanno valutato Loruni
        </span>
      </div>
    </div>
  )
}
