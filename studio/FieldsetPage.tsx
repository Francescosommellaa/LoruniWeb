import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './fieldset/Base'
import codiceBase from './fieldset/Base.tsx?raw'
import { Esempio as Disabilitato } from './fieldset/Disabilitato'
import codiceDisabilitato from './fieldset/Disabilitato.tsx?raw'
import { Esempio as SenzaPiede } from './fieldset/SenzaPiede'
import codiceSenzaPiede from './fieldset/SenzaPiede.tsx?raw'
import { Esempio as SenzaTitolo } from './fieldset/SenzaTitolo'
import codiceSenzaTitolo from './fieldset/SenzaTitolo.tsx?raw'
import { Esempio as Gruppi } from './fieldset/Gruppi'
import codiceGruppi from './fieldset/Gruppi.tsx?raw'
import { Esempio as Errore } from './fieldset/Errore'
import codiceErrore from './fieldset/Errore.tsx?raw'
import { Esempio as Avviso } from './fieldset/Avviso'
import codiceAvviso from './fieldset/Avviso.tsx?raw'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row">
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const fieldsetGuide: ComponentGuide = {
  description: 'Raggruppa i campi che rispondono alla stessa domanda e tieni vicine le istruzioni e le azioni che li riguardano.',
  examples: [
    { id: 'base', title: 'Preferenze', ...sample(Base, codiceBase) },
    { id: 'disabled', title: 'Disabilitato', ...sample(Disabilitato, codiceDisabilitato) },
    { id: 'senza-piede', title: 'Senza azioni finali', ...sample(SenzaPiede, codiceSenzaPiede) },
    { id: 'senza-titolo', title: 'Senza titolo visibile', ...sample(SenzaTitolo, codiceSenzaTitolo) },
    { id: 'gruppi', title: 'Gruppi indipendenti', ...sample(Gruppi, codiceGruppi) },
    { id: 'errore', title: 'Errore di gruppo', ...sample(Errore, codiceErrore) },
    { id: 'avviso', title: 'Avviso con due azioni', ...sample(Avviso, codiceAvviso) },
  ],
  practices: [
    { label: 'Nome del gruppo', text: <>Usa <code>legend</code> per la domanda comune. Se il contesto è già chiaro, assegna un nome con <code>aria-label</code>. Ogni campo conserva la sua etichetta.</> },
    { label: 'Disponibilità', text: <>Con <code>disabled</code> i controlli nativi escono dalla sequenza di tabulazione e dai dati del modulo. Button, Link e NavigationLink ereditano il blocco. Se manca una sola opzione, disabilita quella e spiegane il motivo.</> },
    { label: 'Colore', text: <>Per i testi disabilitati usa <code>--disabled-label</code>, che segue la tinta di Link sulla superficie del gruppo. Conserva la spunta, i colori dei pulsanti pieni e la geometria del gruppo. Evita di ridurre l’opacità dell’intera scheda.</> },
    { label: 'Messaggi', text: 'Indica nel gruppo come correggere una combinazione di scelte. Se basta cambiare un solo campo, metti il messaggio accanto a quel campo.' },
    { label: 'Azioni', text: 'Usa il piè di pagina per i comandi che riguardano tutto il gruppo. Se le scelte hanno effetto immediato, puoi ometterlo.' },
  ],
}
