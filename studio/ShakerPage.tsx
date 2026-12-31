import { Cursor } from '../src/components/cursor/Cursor'
import { pixels } from './token-values'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './shaker/Base'
import base from './shaker/Base.tsx?raw'
import { Esempio as Dimensioni } from './shaker/Dimensioni'
import dimensioni from './shaker/Dimensioni.tsx?raw'
import { Esempio as Colore } from './shaker/Colore'
import colore from './shaker/Colore.tsx?raw'
import { Esempio as Pulsante } from './shaker/Pulsante'
import pulsante from './shaker/Pulsante.tsx?raw'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates><div className="example-row"><Example /></div></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const shakerGuide: ComponentGuide = {
  description: 'Lo shaker Parisienne segnala una breve attesa dopo un’azione, quando la durata è incerta.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: <>Le tre misure di Button sono {pixels('--dimensions-icon-s')}, {pixels('--dimensions-icon-m')} e {pixels('--dimensions-icon-l')}. Usa XL ({pixels('--dimensions-icon-xl')}) quando lo shaker occupa da solo un’area più ampia.</>,
      ...sample(Dimensioni, dimensioni),
    },
    {
      id: 'base', title: 'Misura predefinita',
      description: 'La misura media coincide con l’icona di Button.',
      ...sample(Base, base),
    },
    {
      id: 'colore', title: 'Colore del testo',
      description: 'Lo shaker eredita il colore del messaggio su entrambi i fondi.',
      ...sample(Colore, colore),
    },
    {
      id: 'pulsante', title: 'Nel pulsante',
      description: 'Premi Aggiorna carta. Il testo resta visibile e puoi ripetere l’azione al termine dell’attesa.',
      ...sample(Pulsante, pulsante),
    },
  ],
  practices: [
    { label: 'Attesa', text: 'Mostra lo shaker accanto al comando solo dopo l’attivazione. Rimuovilo quando arriva la risposta, anche in caso di errore.' },
    { label: 'Contenuto', text: 'Se conosci già la forma del contenuto in arrivo, riservagli lo spazio con Skeleton. Se puoi misurare l’avanzamento, mostra quanto manca.' },
    { label: 'Messaggio', text: <>Descrivi l’operazione con <code>label</code>. Se lo spiega già un messaggio di stato, usa <code>decorative</code> per evitare un doppio annuncio.</> },
    { label: 'Comando', text: <>Usa <code>loading</code> su Button. Il pulsante conserva nome e focus e blocca altri invii. Con <code>showLabelWhileLoading</code> il testo resta accanto allo shaker.</> },
    { label: 'Movimento', text: 'Con movimento ridotto lo shaker resta fermo. Accompagna le attese più lunghe con un messaggio visibile.' },
  ],
}
