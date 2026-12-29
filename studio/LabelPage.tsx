import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './label/Base'
import base from './label/Base.tsx?raw'
import { Esempio as Campo } from './label/Campo'
import campo from './label/Campo.tsx?raw'
import { Esempio as Grafia } from './label/Grafia'
import grafia from './label/Grafia.tsx?raw'
import { Esempio as Disabilitato } from './label/Disabilitato'
import disabilitato from './label/Disabilitato.tsx?raw'
import './label-page.css'

function sample(Example: typeof Campo, source: string) {
  return {
    demo: <Cursor enabled>
      <div className="example-row">
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const labelGuide: ComponentGuide = {
  description: 'Dà un nome al campo e lo mantiene visibile anche mentre scrivi.',
  examples: [
    { id: 'base', title: 'Base', ...sample(Base, base) },
    { id: 'campo', title: 'Con campo',
      description: 'Premi «Nome del cocktail» per iniziare a scrivere.',
      ...sample(Campo, campo) },
    { id: 'grafia', title: 'Grafia originale',
      description: 'La grafia di «pH» resta invariata. L’asterisco indica un campo obbligatorio.',
      ...sample(Grafia, grafia) },
    { id: 'disabled', title: 'Campo disabilitato',
      description: 'Prova entrambe le etichette. Solo la prima permette di modificare la guarnizione.',
      ...sample(Disabilitato, disabilitato) },
  ],
  practices: [
    { label: 'Testo', text: 'Scegli un nome breve e preciso. Lascia nel campo un esempio del valore da inserire.' },
    { label: 'Associazione', text: <>Usa lo stesso valore per <code>htmlFor</code> e per l’<code>id</code> del controllo. Genera un identificatore con <code>useId</code> se il campo si ripete. Senza <code>htmlFor</code> ottieni solo testo.</> },
    { label: 'Campi Loruni', text: <>Passa il nome a <code>label</code> su Text Input. Field collega già l’etichetta al campo. Per le istruzioni usa <code>helperText</code>.</> },
    { label: 'Focus', text: <>Lascia link e pulsanti fuori dall’etichetta. Con Tab raggiungi direttamente il campo. Se imposti <code>disabled</code> sul controllo, Tab lo salta.</> },
  ],
}
