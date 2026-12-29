import { Avatar } from '../../src/components/Avatar'
import { Stelle } from './Stelle'

export function Esempio({ foto }: { foto: string }) {
  const nome = 'Elena Mori'

  return (
    <figure style={{ display: 'grid', gap: 'var(--dimensions-spacing-16)', margin: 0 }}>
      <figcaption style={{ display: 'flex', alignItems: 'center', gap: 'var(--dimensions-spacing-12)' }}>
        <Avatar name={nome} src={foto} decorative />
        <span style={{ display: 'grid', gap: 'var(--dimensions-spacing-4)' }}>
          <span className="type-ui-label-l">{nome}</span>
          <Stelle />
        </span>
      </figcaption>
      <blockquote className="type-brand-editorial-s" style={{ margin: 0, maxWidth: '42ch' }}>
        «Ho chiesto un cocktail fresco e poco dolce. Quello al basilico e lime era proprio come lo volevo.»
      </blockquote>
    </figure>
  )
}
