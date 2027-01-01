import { Brand } from '../src/components/Brand'
import type { FoundationGuide } from './FoundationDocumentation'
import { css, cssBlock, declaration } from './token-values'
import './gradients-guide.css'

function gradient(id: string, title: string, token: string, description: string) {
  const name = '--gradient-gradients-' + token
  const source = declaration(name)
  const angle = source.match(/\(([\d.]+)deg/)
  const direction = angle
    ? '≈ ' + Number(angle[1]).toLocaleString('it-IT', { maximumFractionDigits: 2 }) + '°'
    : 'Dal centro'
  const stops = [...source.matchAll(/(#[\da-f]+)\s+([\d.]+%)/gi)]
  return {
    id, title, description,
    sample: (
      <>
        <div className="gradient-sample" role="img" aria-label={title + ' · ' + stops.length + ' colori'} style={{ backgroundImage: css(name) }}>
          {token === 'linear-1' && <Brand variant="outline" tone="paper" decorative />}
        </div>
        <div className="gradient-key">
          <div><code>{name}</code><strong>{direction}</strong></div>
          <ul className="color-palette" aria-label="Posizione e colore">
            {stops.map(([, color, position]) => (
              <li key={position}>
                <span className="color-chip" aria-hidden="true" style={{ backgroundColor: color }} />
                <strong>{position}</strong>
                <code>{color.replace(/^(#[\da-f]{6})ff$/i, '$1').toUpperCase()}</code>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    css: cssBlock([name]),
  }
}

export const gradientsGuide: FoundationGuide = {
  description: 'Scegli una sfumatura lineare per guidare lo sguardo da un lato all’altro o una radiale per portarlo al centro.',
  sections: [
    gradient('lineare-1', 'Lineare 1', 'linear-1',
      'Il pittogramma chiaro risalta a sinistra, dove il fondo è più scuro.'),
    gradient('radiale-1', 'Radiale 1', 'radial-1',
      'La luce parte dal centro, attraversa il Vermilion e si attenua verso i bordi.'),
    gradient('lineare-2', 'Lineare 2', 'linear-2',
      'Dal basso a sinistra, il Vermilion sfuma nel tono scuro in alto a destra.'),
  ],
  practices: [
    { label: 'Posizione', text: 'Le percentuali indicano dove compare ogni colore. Nel gradiente radiale lo 0% coincide con il centro.' },
    { label: 'Contrasto', text: 'Appoggia il testo chiaro sulla zona più scura. Controlla che resti leggibile anche quando cambia il formato del fondo.' },
    { label: 'Proporzioni', text: 'Conta anche le sfumature tra gli accenti caldi. Mantienili entro circa il 10% del peso visivo della pagina.' },
    { label: 'Variabili CSS', text: <>Usa <code>background-image: var(--gradient-gradients-linear-1)</code> per conservare l’angolo e le posizioni originali.</> },
  ],
}
