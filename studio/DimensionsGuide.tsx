import { ArrowRight } from 'lucide-react'
import { NavigationLink } from '../src/components/NavigationLink'
import { Cursor } from '../src/components/cursor/Cursor'
import type { FoundationGuide } from './FoundationDocumentation'
import { Scale } from './foundations'
import { cssBlock, group, pixels } from './token-values'
import './dimensions-guide.css'

const icon = '--dimensions-icon-l'
const touch = '--dimensions-control-height-touch'

export const dimensionsGuide: FoundationGuide = {
  description: 'Un’icona piccola può avere un’area attiva ampia. Scegli quanto spazio dare al simbolo e quanto lasciarne per il tocco.',
  sections: [
    {
      id: 'area', title: 'Icona e area attiva',
      description: 'La freccia occupa metà dell’altezza del link. Premi vicino al bordo di «Taglie» per aprire il confronto tra i formati di NavigationLink.',
      sample: (
        <Cursor enabled className="dimension-study">
          <div><small>Icona L</small><strong>{pixels(icon)}</strong></div>
          <NavigationLink href="#componenti/navigation-link/dimensioni" surface="secondary" size="large" icon={ArrowRight}>
            Taglie
          </NavigationLink>
          <div><small>Altezza Touch</small><strong>{pixels(touch)}</strong></div>
        </Cursor>
      ),
      css: cssBlock([icon, touch]),
    },
    {
      id: 'altezze', title: 'Altezza dei controlli',
      description: 'Confronta le quattro altezze. Gli angoli seguono il raggio previsto per ciascun livello.',
      sample: <Scale kind="control-height" />,
      css: cssBlock(group('dimensions-control-height')),
    },
    {
      id: 'icone', title: 'Icone',
      description: 'Ogni quadrato mostra lo spazio riservato all’icona, compreso il margine attorno al simbolo.',
      sample: <Scale kind="icon" />,
      css: cssBlock(group('dimensions-icon')),
    },
  ],
  practices: [
    { label: 'Taglie', text: 'Per Button e NavigationLink, Small corrisponde a Compact, Medium a Default e Large a Touch.' },
    { label: 'Large', text: 'Il collegamento Large dell’esempio è alto 48 px. Il livello Large della scala misura 56 px.' },
    { label: 'Tocco', text: 'Su uno schermo tattile Button e NavigationLink passano a un’altezza minima di 48 px. L’icona mantiene la misura della taglia scelta.' },
    { label: 'Ingrandimento', text: 'Le misure in pixel si riferiscono a un testo di base di 16 px. Ingrandiscilo e controlla che etichetta e icona restino leggibili.' },
  ],
}
