import type { ComponentProps, ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide, ComponentPage } from './component-guide'
import { Esempio as Sizes } from './navigation-link/Sizes'
import sizesCode from './navigation-link/Sizes.tsx?raw'
import { Esempio as Icons } from './navigation-link/Icons'
import iconsCode from './navigation-link/Icons.tsx?raw'
import { Esempio as Arrows } from './navigation-link/Arrows'
import arrowsCode from './navigation-link/Arrows.tsx?raw'
import { Esempio as FullWidth } from './navigation-link/FullWidth'
import fullWidthCode from './navigation-link/FullWidth.tsx?raw'
import { Esempio as Vertical } from './navigation-link/Vertical'
import verticalCode from './navigation-link/Vertical.tsx?raw'
import { Esempio as Variants } from './navigation-link/Variants'
import variantsCode from './navigation-link/Variants.tsx?raw'
import { Esempio as Disabled } from './navigation-link/Disabled'
import disabledCode from './navigation-link/Disabled.tsx?raw'
import { SectionNav } from './navigation-link/SectionNav'
import sectionNavCode from './navigation-link/SectionNav.tsx?raw'
import { PageDirections } from './navigation-link/PageDirections'
import pageDirectionsCode from './navigation-link/PageDirections.tsx?raw'
import './navigation-link-page.css'

function example(name: string, demo: ReactNode, source: string) {
  return {
    demo: <Cursor enabled className={'example-row navigation-' + name}>{demo}</Cursor>,
    code: source.replace('../../src/components/NavigationLink', './components/NavigationLink').trim(),
  }
}

export function navigationGuide(sections: string[], catalog: ComponentPage[], prepare: ComponentProps<typeof SectionNav>['prepare']): ComponentGuide {
  const pages = catalog.map(({ title, href }) => ({ title, href }))
  return {
    description: 'Collega le pagine del sito e indica la posizione corrente nei menu.',
    examples: [
      {
        id: 'dimensioni', title: 'Dimensioni',
        ...example('sizes', <Sizes />, sizesCode),
      },
      {
        id: 'varianti', title: 'Varianti',
        description: 'Dai risalto alla destinazione principale. Usa una superficie più discreta per le alternative e i ritorni.',
        ...example('surfaces', <Variants />, variantsCode),
      },
      {
        id: 'icona', title: 'Solo icona',
        description: 'Indica la destinazione con aria-label o aria-labelledby.',
        ...example('icons', <Icons />, iconsCode),
      },
      {
        id: 'icone', title: 'Prefisso e suffisso',
        description: 'Usa iconPosition="start" per il ritorno. Per avanzare lascia la freccia dopo il testo.',
        ...example('arrows', <Arrows />, arrowsCode),
      },
      {
        id: 'larghezza', title: 'Larghezza completa',
        description: 'Con fullWidth il link occupa tutta la riga. Il testo può andare a capo.',
        ...example('width', <FullWidth />, fullWidthCode),
      },
      {
        id: 'menu-verticale', title: 'Menu verticale',
        description: 'Nel menu laterale lo sfondo evidenzia la pagina aperta.',
        ...example('preview', <Vertical />, verticalCode),
      },
      {
        id: 'menu-orizzontale', title: 'Menu orizzontale',
        description: 'La linea sotto Componenti indica la sezione aperta, come nella barra dello Studio.',
        ...example('horizontal', <SectionNav sections={sections} section="Componenti" label="Sezioni dello Studio" prepare={prepare} />,
          sectionNavCode + `
export function Esempio() {
  return <SectionNav sections={${JSON.stringify(sections)}} section="Componenti" label="Sezioni dello Studio" />
}`),
      },
      {
        id: 'direzioni', title: 'Precedente e successivo',
        description: 'Prova le direzioni di Collapse. Puoi cliccare anche sulla dicitura sopra il nome.',
        ...example('directions', <PageDirections current="#componenti/collapse" catalog={catalog} label="Pagine vicine a Collapse" prepare={prepare} />,
          pageDirectionsCode + `
export function Esempio() {
  const pagine = ${JSON.stringify(pages, null, 2).replaceAll('\n', '\n  ')}
  return <PageDirections current="#componenti/collapse" catalog={pagine} label="Pagine vicine a Collapse" />
}`),
      },
      {
        id: 'disabled', title: 'Disabilitato',
        description: 'Mantieni href nelle proprietà. Con disabled il link perde la destinazione e Tab salta la voce.',
        ...example('disabled', <Disabled />, disabledCode),
      },
    ],
    practices: [
      { label: 'Destinazione', text: 'Usa NavigationLink per un percorso interno, Link per una fonte esterna o un riferimento nel testo e Button per un’azione. Evita controlli annidati.' },
      { label: 'Pagina corrente', text: 'Assegna aria-current="page" alla voce indicata dal router. Senza router, matchLocation confronta l’indirizzo completo, frammento incluso. Le visite non cambiano il colore.' },
      { label: 'Dimensioni', text: 'Le taglie small, medium e large misurano 32, 40 e 48 px. Su touch l’area attiva raggiunge almeno 48 px. Senza size, primary e secondary usano large e ghost usa medium.' },
      { label: 'Tastiera', text: 'Verifica il focus con Tab e apri il percorso con Invio. Lascia al browser l’apertura in un’altra scheda e il menu contestuale.' },
    ],
  }
}
