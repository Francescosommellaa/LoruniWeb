import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Variants } from './link/Variants'
import variantsCode from './link/Variants.tsx?raw'
import { Esempio as Icons } from './link/Icons'
import iconsCode from './link/Icons.tsx?raw'
import { Esempio as Inline } from './link/Inline'
import inlineCode from './link/Inline.tsx?raw'
import { Esempio as NewTab } from './link/NewTab'
import newtabCode from './link/NewTab.tsx?raw'
import { Esempio as Disabled } from './link/Disabled'
import disabledCode from './link/Disabled.tsx?raw'
import './link-page.css'

function example(name: string, demo: ReactNode, source: string) {
  return {
    demo: <Cursor enabled className={'example-row link-' + name}>{demo}</Cursor>,
    code: source.replace('../../src/components/Link', './components/Link').trim(),
  }
}

export const linkGuide: ComponentGuide = {
  description: 'Rimanda a una risorsa esterna, a un recapito o a una pagina citata nel testo. Qui il clic mostra il colore di visita senza aprire la destinazione.',
  examples: [
    {
      id: 'varianti', title: 'Varianti',
      description: 'Usa underlined per mantenere la sottolineatura a riposo.',
      ...example('variants', <Variants />, variantsCode),
    },
    {
      id: 'icone', title: 'Prefisso e suffisso',
      description: 'Con iconPosition="start" l’icona precede il testo. Di default lo segue.',
      ...example('preview', <Icons />, iconsCode),
    },
    {
      id: 'testo', title: 'Nel testo',
      description: 'Con inline il link eredita il carattere del paragrafo e resta sottolineato su più righe.',
      ...example('copy', <Inline />, inlineCode),
    },
    {
      id: 'nuova-scheda', title: 'Nuova scheda',
      description: 'Con target="_blank" il link annuncia l’apertura e aggiunge noopener. Nella demo la scheda resta chiusa.',
      ...example('blank', <NewTab />, newtabCode),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      description: <>Con <code>disabled</code> testo, icona e sottolineatura usano <code>--link-disabled</code>. Scegli la tinta in base al fondo su cui appare il link. Su chiaro usa Border Subtle (#BDBDBE), su scuro Text Secondary (#454548). In colori forzati usa GrayText.</>,
      ...example('disabled', <Disabled />, disabledCode),
    },
  ],
  practices: [
    { label: 'Disabilitato', text: <>Mantieni <code>href</code> nelle proprietà. Il link conserva il nome e il ruolo, espone <code>aria-disabled="true"</code> e rimuove la destinazione dal documento. Tab salta il link. Passaggio e pressione non avviano animazioni, visite o aperture.</> },
    { label: 'Aspetto', text: 'Mantieni la sottolineatura permanente, le dimensioni e il fondo trasparente. Non abbassare l’opacità del gruppo. Anche NavigationLink senza riempimento e i testi esterni dei controlli disabilitati seguono questa regola. Per esempio, un campo usa la stessa tinta per etichetta e suggerimento. Primary e Secondary conservano le proprie tinte disabilitate.' },
    { label: 'Confronto', text: 'Confronta il link disponibile e quello disabilitato sullo stesso fondo. Tra i due colori del testo mantieni un contrasto di almeno 3 a 1. Per il testo disabilitato verifica la tinta esatta, anche quando il contrasto con il fondo scende sotto 4,5 a 1.' },
    { label: 'Destinazione', text: 'Scegli un testo comprensibile anche fuori contesto. Usa un URL, un frammento nel testo, mailto: o tel:.' },
    { label: 'Navigazione', text: 'Usa NavigationLink per i percorsi interni e Button per le azioni. Evita controlli annidati.' },
    { label: 'Tastiera', text: 'Verifica il focus con Tab e apri il link con Invio. Lascia al browser il menu contestuale e la gestione delle schede.' },
    { label: 'Interazione', text: 'Al passaggio Scia sottolinea il testo e alla pressione il tratto si ispessisce. Il colore di visita dipende dalla cronologia del browser.' },
  ],
}
