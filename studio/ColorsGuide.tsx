import type { FoundationGuide } from './FoundationDocumentation'
import { BrandPalette, InterfacePalette, Palette, StatusPalette } from './ColorSamples'
import { cssBlock, group } from './token-values'

const brand = 'colori-semantici-brand'
const ui = 'colori-semantici-ui'
const status = ui + '-status'
const brandColors = group(brand)
const interfaceColors = group(ui).filter(name => !name.startsWith('--' + status + '-'))

function scale(id: string, title: string, description: string) {
  const prefix = 'colori-base-' + id
  const names = group(prefix)
  return {
    id, title, description,
    sample: <div className="color-scale"><Palette names={names} prefix={prefix} /></div>,
    css: cssBlock(names),
  }
}

export const colorsGuide: FoundationGuide = {
  description: 'Usa Neutral per testi e superfici, Earth per dare calore e Vermilion per gli accenti.',
  sections: [
    {
      id: 'marchio', title: 'Palette del marchio',
      sample: <BrandPalette names={brandColors} prefix={brand} />, css: cssBlock(brandColors),
    },
    {
      id: 'interfaccia', title: 'Interfaccia',
      description: 'Scegli il colore in base al ruolo. Per esempio, Text Primary usa Neutral 950.',
      sample: <InterfacePalette names={interfaceColors} prefix={ui} />, css: cssBlock(interfaceColors),
    },
    {
      id: 'stati', title: 'Stati',
      description: 'Abbina testo e fondo dello stesso stato. Indica l’esito anche a parole.',
      sample: <StatusPalette status={status} />, css: cssBlock([...group('colori-base-status'), ...group(status)]),
    },
    scale('neutral', 'Neutral', 'Scegli toni vicini per distinguere le superfici e un contrasto netto per il testo.'),
    scale('earth', 'Earth', 'Earth 500 affianca i neutri. Earth 200 evidenzia l’azione principale sul fondo chiaro.'),
    scale('vermilion', 'Vermilion', 'Usa Vermilion 500 per un dettaglio, come la linea sotto la sezione attiva.'),
  ],
  practices: [
    { label: 'Proporzioni', text: 'Mantieni gli accenti Vermilion entro circa il 10% del peso visivo della pagina. Conta anche i gradienti e i toni caldi come Earth 200.' },
    { label: 'Azioni', text: 'Parti da Secondary per i comandi ordinari. Riserva Primary all’azione principale della pagina o del dialogo aperto.' },
    { label: 'Variabili CSS', text: <>Usa la variabile del ruolo, ad esempio <code>var(--colori-semantici-ui-text-primary)</code>. Se la tonalità cambia, la variabile segue la nuova scelta.</> },
    { label: 'Leggibilità', text: 'Prova i due temi. Controlla il contrasto di testi e bordi e segui il focus con la tastiera.' },
  ],
}
