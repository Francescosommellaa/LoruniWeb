import { Misura } from '../../src/components/Misura'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const tone = (name: string) => {
    const foreground = `var(--colori-semantici-ui-status-${name}-foreground)`
    const background = `var(--colori-semantici-ui-status-${name}-background)`
    return surface === 'dark'
      ? `color-mix(in srgb, ${background} 75%, ${foreground})`
      : foreground
  }
  return <div className="misura-pie-grid">
    <span className="misura-inline">
      <Misura variant="pie" value={50} />
      Testo · 50%
    </span>
    <span className="misura-inline">
      <Misura variant="pie" value={50} color={tone('info')} />
      Info · 50%
    </span>
    <span className="misura-inline">
      <Misura variant="pie" value={50} color={tone('warning')} />
      Avviso · 50%
    </span>
    <span className="misura-inline">
      <Misura variant="pie" value={50} color={tone('error')} />
      Errore · 50%
    </span>
  </div>
}
