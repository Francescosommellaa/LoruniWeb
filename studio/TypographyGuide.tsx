import type { FoundationGuide } from './FoundationDocumentation'
import { cssBlock, group, pixels, value } from './token-values'
import './typography-guide.css'

const roles = {
  Etichetta: 'ui-label-m',
  Titolo: 'brand-display-m',
  Enfasi: 'brand-editorial-l',
  Testo: 'ui-body-m',
}

function styleName(style: string) {
  const [, role, size] = style.split('-')
  return role[0].toUpperCase() + role.slice(1) + (size ? ' ' + size.toUpperCase() : '')
}

function family(id: string, title: string, prefix: string, description: string) {
  // Keep the order within each scale, with the caption after the labels.
  const names = group('font-' + prefix).sort((a, b) => Number(a.endsWith('-caption')) - Number(b.endsWith('-caption')))
  return {
    id, title, description,
    sample: (
      <ul className="type-specimens">
        {names.map(name => {
          const style = name.slice('--font-'.length)
          const token = '--typography-' + style
          return (
            <li className="specimen" key={name}>
              <span className={'type-' + style}>Luna rosa</span>
              <div>
                <strong>{styleName(style)}</strong>
                <code>.type-{style}</code>
              </div>
              <small>{pixels(token + '-font-size')} / {pixels(token + '-line-height')} · Peso {value(token + '-font-weight')}</small>
            </li>
          )
        })}
      </ul>
    ),
    css: cssBlock(names),
  }
}

export const typographyGuide: FoundationGuide = {
  description: 'Usa Instrument Serif per i titoli del marchio e Arimo per i testi e i comandi.',
  sections: [
    {
      id: 'gerarchia', title: 'Gerarchia',
      sample: (
        <>
          <div className="type-menu-sample">
            <span className={'type-' + roles.Etichetta}>Carta dei cocktail</span>
            <span className={'type-' + roles.Titolo}>Luna <em className={'type-' + roles.Enfasi}>rosa</em></span>
            <span className={'type-' + roles.Testo}>Gin, pompelmo rosa, rosmarino e soda.</span>
          </div>
          <dl className="type-roles">
            {Object.entries(roles).map(([role, style]) => (
              <div key={role}>
                <dt>{role}</dt>
                <dd>{value('--typography-' + style + '-font-family').replaceAll("'", '')} <span>{styleName(style)}</span></dd>
              </div>
            ))}
          </dl>
        </>
      ),
      css: cssBlock(Object.values(roles).map(style => '--font-' + style)),
    },
    family('instrument-serif', 'Instrument Serif', 'brand',
      'Usa Display in apertura, Heading per le sezioni ed Editorial per il corsivo.'),
    family('arimo', 'Arimo', 'ui',
      'Display e Heading distinguono i titoli. Usa Body per i paragrafi, Label per i comandi e Caption per le didascalie.'),
  ],
  practices: [
    { label: 'Gerarchia', text: 'Scegli prima il corpo del testo. Affiancagli un titolo che si distingua anche senza colore.' },
    { label: 'Enfasi', text: 'Riserva il corsivo a poche parole. In «Luna rosa», Display M ed Editorial L hanno lo stesso corpo e la stessa interlinea.' },
    { label: 'Misure', text: 'Leggi nell’ordine corpo, interlinea e peso. I pixel indicati corrispondono a una base di 16 px.' },
    { label: 'Leggibilità', text: 'Controlla i titoli su uno schermo stretto e ingrandisci il testo al 200%. Lascia che le righe vadano a capo senza tagliare le parole.' },
  ],
}
