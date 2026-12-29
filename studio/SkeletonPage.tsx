import type { ComponentGuide } from './component-guide'
import { Preview } from './skeleton/Preview'
import { Esempio as Dimensioni } from './skeleton/Dimensioni'
import dimensioni from './skeleton/Dimensioni.tsx?raw'
import { Esempio as Contenuto } from './skeleton/Contenuto'
import contenuto from './skeleton/Contenuto.tsx?raw'
import { Esempio as Forme } from './skeleton/Forme'
import forme from './skeleton/Forme.tsx?raw'
import { Esempio as Statico } from './skeleton/Statico'
import statico from './skeleton/Statico.tsx?raw'

function sample(id: string, Example: typeof Dimensioni, source: string) {
  return {
    id,
    demo: <Preview Example={Example} id={id} />,
    code: source.replace('../../src/components/', './components/').trim(),
  }
}

export const skeletonGuide: ComponentGuide = {
  description: 'Riserva lo spazio di un contenuto durante il caricamento.',
  examples: [
    {
      title: 'Dimensioni fisse',
      description: 'Disattiva «In caricamento» per vedere il nome e gli ingredienti nelle due righe riservate.',
      ...sample('dimensioni', Dimensioni, dimensioni),
    },
    {
      title: 'Dimensioni dal contenuto',
      description: 'Ogni sagoma prende la misura del testo che racchiude. Prova a restringere la pagina.',
      ...sample('contenuto', Contenuto, contenuto),
    },
    {
      title: 'Forme',
      description: 'Segui il profilo del campione finale. A parità di larghezza e altezza, la capsula diventa un cerchio.',
      ...sample('forme', Forme, forme),
    },
    {
      title: 'Senza animazione',
      description: 'In un elenco puoi tenere ferme le righe per evitare che più riflessi si muovano insieme.',
      ...sample('statico', Statico, statico),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Usa Skeleton se conosci già la struttura della scheda. Se il caricamento fallisce o non ci sono risultati, spiega cosa è successo al posto delle sagome.' },
    { label: 'Ingombro', text: <>Usa <code>width</code> e <code>height</code> quando il contenuto manca. Se è già presente, imposta <code>loading</code> e lascia che sia il contenuto a dare la misura.</> },
    { label: 'Azioni', text: <>Per un pulsante già premuto usa <code>Button</code> con <code>loading</code>. Lo shaker segnala l’attesa e il comando conserva nome e focus.</> },
    { label: 'Accessibilità', text: <>Imposta <code>aria-busy</code> sul gruppo e <code>aria-live="polite"</code> dove arriva il risultato. Lascia i comandi fuori dalle sagome. Con movimento ridotto il riflesso si ferma.</> },
  ],
}
