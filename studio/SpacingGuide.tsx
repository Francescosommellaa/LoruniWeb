import type { FoundationGuide } from './FoundationDocumentation'
import { Scale } from './foundations'
import { css, cssBlock, group, pixels } from './token-values'
import './typography-guide.css'
import './spacing-guide.css'

const within = '--dimensions-spacing-8'
const between = '--dimensions-spacing-32'

export const spacingGuide: FoundationGuide = {
  description: 'Avvicina gli elementi che appartengono allo stesso gruppo. Lascia più spazio tra un gruppo e l’altro.',
  sections: [
    {
      id: 'carta', title: 'Distanze nella carta',
      description: `Lascia ${pixels(within)} tra il nome e gli ingredienti e ${pixels(between)} tra i due cocktail.`,
      sample: (
        <dl className="type-menu-sample spacing-menu" style={{ gap: css(between) }}>
          <div style={{ gap: css(within) }}>
            <dt className="type-brand-heading-m">Luna <em className="type-brand-editorial-m">rosa</em></dt>
            <dd>Gin, pompelmo rosa, rosmarino e soda.</dd>
          </div>
          <div style={{ gap: css(within) }}>
            <dt className="type-brand-heading-m">Tè <em className="type-brand-editorial-m">verde</em></dt>
            <dd>Tè verde, lime, menta e ghiaccio.</dd>
          </div>
        </dl>
      ),
      css: cssBlock([within, between]),
    },
    {
      id: 'scala', title: 'Scala',
      description: 'Ogni barra mostra la distanza effettiva. I valori in pixel si riferiscono a una base di 16 px.',
      sample: <Scale kind="spacing" />,
      css: cssBlock(group('dimensions-spacing')),
    },
  ],
  practices: [
    { label: 'Gruppi', text: 'Tieni un’etichetta vicino al suo campo. Lascia più spazio prima dell’etichetta successiva.' },
    { label: 'Allineamento', text: 'Usa lo stesso spazio interno per allineare i testi di schede affiancate.' },
    { label: 'Distanze', text: <>Usa <code>gap</code> per separare le voci di una lista e <code>padding</code> per distanziarle dal bordo.</> },
    { label: 'Ingrandimento', text: <>Conserva le misure in <code>rem</code>. Ingrandisci il testo al 200% e controlla che resti chiaro quali elementi vanno letti insieme.</> },
  ],
}
