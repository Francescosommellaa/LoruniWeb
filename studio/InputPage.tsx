import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dimensioni } from './input/Dimensioni'
import dimensioni from './input/Dimensioni.tsx?raw'
import { Esempio as Affissi } from './input/Affissi'
import affissi from './input/Affissi.tsx?raw'
import { Esempio as Segmenti } from './input/Segmenti'
import segmenti from './input/Segmenti.tsx?raw'
import { Esempio as Disabilitato } from './input/Disabilitato'
import disabilitato from './input/Disabilitato.tsx?raw'
import { Esempio as Ricerca } from './input/Ricerca'
import ricerca from './input/Ricerca.tsx?raw'
import { Esempio as Scorciatoia } from './input/Scorciatoia'
import scorciatoia from './input/Scorciatoia.tsx?raw'
import { Esempio as Validazione } from './input/Validazione'
import validazione from './input/Validazione.tsx?raw'
import { Esempio as Etichetta } from './input/Etichetta'
import etichetta from './input/Etichetta.tsx?raw'
import { Esempio as Arrotondati } from './input/Arrotondati'
import arrotondati from './input/Arrotondati.tsx?raw'
import { Esempio as Icone } from './input/Icone'
import icone from './input/Icone.tsx?raw'
import { Esempio as Password } from './input/Password'
import password from './input/Password.tsx?raw'
import { Esempio as SolaLettura } from './input/SolaLettura'
import solaLettura from './input/SolaLettura.tsx?raw'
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
    { id: 'affissi', title: 'Prefisso e suffisso',
      description: 'Scrivi solo la parte variabile. Quando cancelli il numero del lotto, le sigle restano al loro posto.',
      ...sample(Affissi, affissi) },
    { id: 'segmenti', title: 'Campi divisi',
      description: 'Cerca un Paese o un prefisso, per esempio Francia o +33. Per il sito scrivi solo il nome. Il protocollo https:// è fisso. Puoi tenere .es, scegliere un’altra estensione o scriverne una come .studio.',
      ...sample(Segmenti, segmenti) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'Confronta testo, email, telefono, sito, password e ricerca. Tab salta anche i selettori e i pulsanti.',
      ...sample(Disabilitato, disabilitato) },
    { id: 'ricerca', title: 'Ricerca',
      description: 'Filtra gli ingredienti. Premi Esc o usa la croce per svuotare il campo e riprendere a scrivere.',
      ...sample(Ricerca, ricerca) },
    { id: 'scorciatoia', title: 'Scorciatoia',
      description: 'Ctrl K o ⌘ K apre la ricerca dello Studio. Quando scrivi qui, Esc cancella il testo.',
      ...sample(Scorciatoia, scorciatoia) },
    { id: 'validazione', title: 'Validazione',
      description: 'Scrivi «aurora» e premi Tab. Correggi con «aurora@example.org» e premi di nuovo Tab per verificare il formato.',
      ...sample(Validazione, validazione) },
    { id: 'etichetta', title: 'Etichetta',
      description: 'Premi l’etichetta per iniziare a scrivere. L’asterisco indica un campo obbligatorio.',
      ...sample(Etichetta, etichetta) },
    { id: 'arrotondati', title: 'Campi arrotondati',
      description: 'Confronta prefisso e suffisso separati da una linea con l’unità di misura senza divisore.',
      ...sample(Arrotondati, arrotondati) },
    { id: 'icone', title: 'Icone',
      description: 'Usa una sola icona per lato. Se c’è già un prefisso come @, lascia che sia quello a introdurre il testo.',
      ...sample(Icone, icone) },
    { id: 'password', title: 'Visibilità della password',
      description: 'Seleziona parte del testo e premi l’occhio. La selezione resta anche quando nascondi la password.',
      ...sample(Password, password) },
    { id: 'sola-lettura', title: 'Sola lettura',
      description: 'Puoi selezionare e copiare il valore.',
      ...sample(SolaLettura, solaLettura) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Textarea per più righe, Number Input per quantità con limiti o incrementi e Combobox per cercare tra opzioni note.' },
    { label: 'Etichetta', text: <>Usa <code>label</code> per il nome, <code>placeholder</code> per un esempio e <code>helperText</code> per le istruzioni. A campo vuoto l’esempio è in corsivo. Il valore digitato è in tondo. Field collega i testi al controllo. L’asterisco indica un campo obbligatorio.</> },
    { label: 'Valore', text: <>Usa <code>defaultValue</code> per il testo iniziale oppure <code>value</code> con <code>onChange</code>. Scegli <code>type</code>, <code>inputMode</code> e <code>autoComplete</code> in base al dato richiesto.</> },
    { label: 'Parti fisse', text: <>Usa <code>prefix</code> e <code>suffix</code> per testi brevi come LOT- o persone. Restano fuori dal valore e non attivano il campo. La tinta è più tenue del valore e più leggibile del testo disabilitato. Le icone seguono lo stato del controllo.</> },
    { label: 'Sito web', text: <>Usa il campo diviso con <code>https://</code> fisso ed estensione modificabile. Il dominio può contenere fino a 253 caratteri ASCII, punti inclusi. Ogni parte ammette da 1 a 63 caratteri e l’ultima da 2 a 63 lettere. Il controllo riguarda il formato, senza verificare la registrazione.</> },
    { label: 'Campi divisi', text: <>Assegna al <code>segment</code> un’etichetta e un nome propri. Usa <code>onValueChange</code> per leggere la scelta separatamente dal testo. Invio conferma, Esc ripristina la scelta precedente.</> },
    { label: 'Messaggi', text: <>Parti da <code>validation</code> con stato <code>neutral</code> per riservare lo spazio. Verifica il dato quando la persona esce dal campo. La compilazione automatica da sola non conferma la validità.</> },
    { label: 'Azioni', text: <>Usa <code>clearable</code> per cancellare il testo in un gesto. Quando servono due comandi affiancati, come Cancella e Mostra password, un divisore li separa. Con <code>readOnly</code> il valore resta copiabile.</> },
  ],
}
