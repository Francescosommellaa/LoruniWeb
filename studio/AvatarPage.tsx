import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Foto } from './avatar/Foto'
import fotoCode from './avatar/Foto.tsx?raw'
import { Esempio as Iniziali } from './avatar/Iniziali'
import inizialiCode from './avatar/Iniziali.tsx?raw'
import ciliegia from './scroller/scroller-ciliegia.webp'

const snippet = (source: string) => source.replaceAll('../../src/components/', './components/').trim()

export const avatarGuide: ComponentGuide = {
  description: 'Affianca la foto o le iniziali al nome di chi scrive una recensione.',
  examples: [
    {
      id: 'foto', title: 'Foto',
      description: 'Nascondi la foto per vedere le iniziali al suo posto.',
      demo: <Cursor enabled buttonStates><div className="example-row"><Foto foto={ciliegia} /></div></Cursor>,
      code: snippet(fotoCode),
    },
    {
      id: 'iniziali', title: 'Iniziali',
      description: 'Da Luca si ricava «L», da Èlia De Rosa «ÈR».',
      demo: <div className="example-row"><Iniziali /></div>,
      code: snippet(inizialiCode),
    },
  ],
  practices: [
    { label: 'Nome', text: <>Passa a <code>name</code> il nome con cui la persona firma la recensione. Mantienilo visibile anche quando la foto è disponibile.</> },
    { label: 'Foto', text: <>Usa per <code>src</code> un percorso locale che inizia con <code>/</code>. Scegli una foto con il soggetto al centro. Durante il caricamento o in caso di errore restano le iniziali.</> },
    { label: 'Accessibilità', text: <>Accanto al nome usa <code>decorative</code> per evitare che venga letto due volte. Se l’avatar compare da solo, lascia che lo screen reader annunci il nome completo.</> },
  ],
}
