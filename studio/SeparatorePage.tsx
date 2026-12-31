import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Orizzontale } from './separatore/Orizzontale'
import orizzontale from './separatore/Orizzontale.tsx?raw'
import { Esempio as Verticale } from './separatore/Verticale'
import verticale from './separatore/Verticale.tsx?raw'
import { Esempio as Scheda } from './separatore/Scheda'
import scheda from './separatore/Scheda.tsx?raw'

function sample(Example: typeof Orizzontale, source: string) {
  return {
    demo: <Cursor enabled style={{ padding: 'var(--gap)' }}><Example /></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const separatoreGuide: ComponentGuide = {
  description: 'Usa una linea sottile per distinguere gruppi vicini quando lo spazio da solo non basta.',
  examples: [
    {
      id: 'orizzontale', title: 'Orizzontale',
      description: 'La linea segna il passaggio dalle note di gusto alla presentazione del cocktail.',
      ...sample(Orizzontale, orizzontale),
    },
    {
      id: 'verticale', title: 'Verticale',
      description: 'Passa da un link all’altro con Tab. Solo i link ricevono il focus.',
      ...sample(Verticale, verticale),
    },
    {
      id: 'scheda', title: 'Dentro una scheda',
      description: 'Per portare la linea fino al bordo, applica lo spazio interno solo al titolo e al testo.',
      ...sample(Scheda, scheda),
    },
  ],
  practices: [
    { label: 'Gerarchia', text: 'Se titoli e spazi distinguono già i gruppi, evita di aggiungere una linea tra ogni voce.' },
    { label: 'Orientamento', text: <>Usa <code>orientation="vertical"</code> in una riga flex. La linea prende l’altezza della riga. Se le voci passano in colonna, torna all’orientamento orizzontale.</> },
    { label: 'Accessibilità', text: <>La linea è decorativa per impostazione predefinita. Imposta <code>{'decorative={false}'}</code> quando il cambio di argomento è utile anche a chi ascolta il contenuto.</> },
  ],
}
