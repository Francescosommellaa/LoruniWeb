import { Brand } from '../src/components/Brand'
import { css, declaration, group, label, value } from './token-values'
import './colors-guide.css'

type PaletteProps = { names: string[], prefix: string }

function Swatch({ name, prefix }: { name: string, prefix: string }) {
  const source = declaration(name).match(/^var\(--colori-base-(?:status-)?([\w-]+)\)$/)?.[1]
  return (
    <li>
      <span className="color-chip" aria-hidden="true" style={{ backgroundColor: css(name) }} />
      <strong>{label(name, prefix)}</strong>
      {source && <small>{source.replaceAll('-', ' ')}</small>}
      <code>{value(name).replace(/^(#[\da-f]{6})ff$/i, '$1').toUpperCase()}</code>
    </li>
  )
}

export function Palette({ names, prefix }: PaletteProps) {
  return (
    <ul className="color-palette">
      {names.map(name => <Swatch key={name} name={name} prefix={prefix} />)}
    </ul>
  )
}

export function BrandPalette(props: PaletteProps) {
  return (
    <div className="brand-palette">
      <div className="palette-landscape" role="img" aria-label="Tramonto Loruni. Il sole Vermilion emerge tra colline Earth e Neutral.">
        <Brand variant="wordmark" tone="ink" decorative />
        <svg viewBox="0 0 900 200" preserveAspectRatio="none">
          <path fill={css('--colori-semantici-brand-surface')}
            d="M0 180Q185 206 409 132C635 56 700 151 900 49V200H0Z" />
          <path fill={css('--colori-semantici-brand-support')}
            d="M234 200C392 103 543 171 685 135S824 69 900 63V200Z" />
          <path fill={css('--colori-semantici-brand-dominant')}
            d="M0 164C184 98 317 217 562 176S770 111 900 142V200H0Z" />
        </svg>
      </div>
      <Palette {...props} />
    </div>
  )
}

export function InterfacePalette({ names, prefix }: PaletteProps) {
  return (
    <div className="interface-palette">
      {[
        { title: 'Fondi e superfici', roles: ['background', 'surface'] },
        { title: 'Testi', roles: ['text'] },
        { title: 'Bordi', roles: ['border'] },
        { title: 'Accenti e azioni', roles: ['accent', 'action'] },
      ].map(({ title, roles }) => (
        <div key={title}>
          <h3>{title}</h3>
          <Palette prefix={prefix} names={names.filter(name =>
            roles.some(role => name.startsWith('--' + prefix + '-' + role + '-')))} />
        </div>
      ))}
    </div>
  )
}

export function StatusPalette({ status }: { status: string }) {
  const states = { success: 'Confermato', error: 'Errore', warning: 'Attenzione', info: 'Informazione' }
  return (
    <div className="status-palette">
      {Object.entries(states).map(([id, text]) => {
        const prefix = status + '-' + id
        return (
          <div key={id}>
            <h3>{id}</h3>
            <span className="status-sample" style={{
              color: css('--' + prefix + '-foreground'),
              backgroundColor: css('--' + prefix + '-background'),
            }}>{text}</span>
            <Palette prefix={prefix} names={group(prefix)} />
          </div>
        )
      })}
    </div>
  )
}
