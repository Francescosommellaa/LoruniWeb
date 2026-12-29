import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dimensioni } from './input/Dimensioni'
import dimensioni from './input/Dimensioni.tsx?raw'
import { Esempio as Icone } from './input/Icone'
import icone from './input/Icone.tsx?raw'
import { Esempio as Affissi } from './input/Affissi'
import affissi from './input/Affissi.tsx?raw'
import { Esempio as Ricerca } from './input/Ricerca'
import ricerca from './input/Ricerca.tsx?raw'
import { Esempio as Validazione } from './input/Validazione'
import validazione from './input/Validazione.tsx?raw'
import { Esempio as Password } from './input/Password'
import password from './input/Password.tsx?raw'
import { Esempio as SolaLettura } from './input/SolaLettura'
import solaLettura from './input/SolaLettura.tsx?raw'
import { Esempio as Disabilitato } from './input/Disabilitato'
import disabilitato from './input/Disabilitato.tsx?raw'
import './input-page.css'

function sample(Example: typeof Dimensioni, source: string) {
  return {
    demo: <Cursor enabled>
      <StudioSurface.Consumer>{surface =>
        <div className="example-row" data-surface={surface}>
          {Example === Disabilitato
            ? <div data-example="disabled"><Example surface={surface} /></div>
            : <Example surface={surface} />}
        </div>}
      </StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const inputGuide: ComponentGuide = {
  description: 'Usa Input per scrivere o cercare un testo su una sola riga. Prova gli esempi con dati di fantasia.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Small, Medium e Large sono alti 32, 40 e 48 px. Large è la misura predefinita.',
      ...sample(Dimensioni, dimensioni) },
    { id: 'icone', title: 'Icone',
      description: 'Un’icona può precedere o seguire il testo. L’etichetta resta sempre visibile.',
      ...sample(Icone, icone) },
    { id: 'affissi', title: 'Prefisso e suffisso',
      description: 'Scrivi solo la parte variabile. Se cancelli il dominio, il protocollo e l’estensione restano al loro posto.',
      ...sample(Affissi, affissi) },
    { id: 'ricerca', title: 'Ricerca',
      description: 'Filtra gli ingredienti. Premi Esc o usa la croce per svuotare il campo e riprendere a scrivere.',
      ...sample(Ricerca, ricerca) },
    { id: 'validazione', title: 'Validazione',
      description: 'Scrivi «aurora» e premi Tab. Correggi con «aurora@example.org» e premi di nuovo Tab per verificare il formato.',
      ...sample(Validazione, validazione) },
    { id: 'password', title: 'Visibilità della password',
      description: 'Seleziona parte del testo e premi l’occhio. La selezione resta anche quando nascondi la password.',
      ...sample(Password, password) },
    { id: 'sola-lettura', title: 'Sola lettura',
      description: 'Puoi selezionare e copiare il valore.',
      ...sample(SolaLettura, solaLettura) },
    { id: 'disabled', title: 'Campo disabilitato',
      description: 'Tab salta il campo e i comandi al suo interno.',
      ...sample(Disabilitato, disabilitato) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Textarea per più righe, Number Input per quantità con limiti o incrementi e Combobox per cercare tra opzioni note.' },
    { label: 'Etichetta', text: <>Usa <code>label</code> per il nome, <code>placeholder</code> per un esempio e <code>helperText</code> per le istruzioni. Field collega i testi al controllo. L’asterisco indica un campo obbligatorio.</> },
    { label: 'Valore', text: <>Usa <code>defaultValue</code> per il testo iniziale oppure <code>value</code> con <code>onChange</code>. Scegli <code>type</code>, <code>inputMode</code> e <code>autoComplete</code> in base al dato richiesto.</> },
    { label: 'Parti fisse', text: <>Mantieni brevi <code>prefix</code> e <code>suffix</code>. Sono esclusi dal valore e dai vincoli di lunghezza. Se chiedi un URL completo, usa <code>type="url"</code> senza parti fisse.</> },
    { label: 'Messaggi', text: <>Parti da <code>validation</code> con stato <code>neutral</code> per riservare lo spazio. Verifica il dato quando la persona esce dal campo. La compilazione automatica da sola non conferma la validità.</> },
    { label: 'Azioni', text: <>Attiva <code>clearable</code> per consentire di cancellare il testo in un gesto. Se il valore deve restare copiabile, scegli <code>readOnly</code>.</> },
  ],
}
