import type { FoundationGuide } from './FoundationDocumentation'
import { Scale } from './foundations'
import { cssBlock, group, pixels } from './token-values'
import './radii-guide.css'

const outer = '--dimensions-radius-2xl'
const inset = '--dimensions-spacing-8'
const inner = '--dimensions-radius-xl'

export const radiiGuide: FoundationGuide = {
  description: 'Quando una superficie ne contiene un’altra, allinea le curve degli angoli attorno allo stesso centro.',
  sections: [
    {
      id: 'concentrici', title: 'Raggi concentrici',
      description: 'Sottrai dal raggio esterno la distanza tra i due profili, bordo incluso.',
      sample: (
        <div className="geometry">
          <div className="outer"><div>{pixels(inner)}</div></div>
          <div>
            <strong>{pixels(outer)} − {pixels(inset)} = {pixels(inner)}</strong>
            <p>Con {pixels(inset)} su ogni lato, il raggio passa da 2XL all’esterno a XL all’interno.</p>
          </div>
        </div>
      ),
      css: cssBlock([outer, inset, inner]),
    },
    {
      id: 'raggi', title: 'Raggi',
      description: 'Confronta gli angoli sulla stessa forma. Usa Full per i cerchi e le capsule.',
      sample: <Scale kind="radius" />,
      css: cssBlock(group('dimensions-radius')),
    },
    {
      id: 'bordi', title: 'Bordi',
      description: 'Le due linee mostrano lo spessore effettivo. Il bordo resta uguale anche quando ingrandisci il testo.',
      sample: <Scale kind="border" />,
      css: cssBlock(group('dimensions-border')),
    },
  ],
  practices: [
    { label: 'Profili paralleli', text: 'Se la distanza tra i profili raggiunge o supera il raggio esterno, lascia retto l’angolo interno.' },
    { label: 'Controlli', text: 'Scegli il raggio in base all’altezza del controllo. Usa 8 px per Compact, 12 px per Default e Touch, 16 px per Large.' },
    { label: 'Button Large', text: 'Il pulsante è alto 48 px e segue il livello Touch. Il suo raggio è di 12 px.' },
    { label: 'Textarea', text: 'Mantieni il raggio di 12 px anche quando il campo cresce su più righe.' },
    { label: 'Checkbox', text: <>Per l’indicatore quadrato usa <code>--radius-indicator</code>. Sottraendo i 2 px di Border Strong agli 8 px di Radius M ottieni 6 px.</> },
  ],
}
