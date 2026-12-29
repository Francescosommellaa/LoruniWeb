import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Irreversibile } from './destructive-action-modal/Irreversibile'
import irreversibile from './destructive-action-modal/Irreversibile.tsx?raw'
import { Esempio as Reversibile } from './destructive-action-modal/Reversibile'
import reversibile from './destructive-action-modal/Reversibile.tsx?raw'
import { Esempio as Caricamento } from './destructive-action-modal/Caricamento'
import caricamento from './destructive-action-modal/Caricamento.tsx?raw'
import { Esempio as Errore } from './destructive-action-modal/Errore'
import errore from './destructive-action-modal/Errore.tsx?raw'

function sample(Example: typeof Irreversibile, source: string) {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row">
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const destructiveActionModalGuide: ComponentGuide = {
  description: 'Chiedi di scrivere il nome dell’elemento prima di eseguire un’azione con conseguenze importanti. Qui puoi fare una prova senza modificare la carta.',
  examples: [
    {
      id: 'irreversibile', title: 'Azione irreversibile',
      description: 'Scrivi Luna rispettando le maiuscole. La fascia in fondo indica cosa perderai.',
      ...sample(Irreversibile, irreversibile),
    },
    {
      id: 'reversibile', title: 'Azione reversibile',
      description: 'Nascondere Alba cambia la carta per tutti. La conferma resta, ma puoi rendere il cocktail di nuovo visibile.',
      ...sample(Reversibile, reversibile),
    },
    {
      id: 'caricamento', title: 'Durante l’attesa',
      description: 'Conferma con Classici. Lo shaker indica che l’operazione è in corso e i comandi restano bloccati fino all’esito.',
      ...sample(Caricamento, caricamento),
    },
    {
      id: 'errore', title: 'Errore e nuovo tentativo',
      description: 'Scrivi Tramonto. Il primo tentativo simula un errore. Premi di nuovo Invio per riprovare con il nome già inserito.',
      ...sample(Errore, errore),
    },
  ],
  practices: [
    { label: 'Quando usarla', text: 'Riserva la conferma scritta ad azioni difficili da annullare o che coinvolgono altre persone. Per chiudere una finestra basta un pulsante.' },
    { label: 'Azione e conseguenze', text: <>Usa un verbo e un oggetto in <code>title</code>. Il pulsante riprende lo stesso testo. In <code>description</code> indica cosa cambierà e per chi. Aggiungi <code>irreversibleDescription</code> solo se non si può tornare indietro.</> },
    { label: 'Conferma', text: <>Scegli per <code>verificationPhrase</code> un nome riconoscibile e univoco. Spazi e maiuscole contano. Il confronto impedisce sviste. Verifica sempre i permessi prima di eseguire l’azione.</> },
    { label: 'Tastiera', text: 'Il focus parte dal campo. Invio conferma quando il nome coincide. Annulla, Esc e il tocco esterno chiudono la finestra e riportano al comando iniziale.' },
    { label: 'Esito', text: <>Gestisci <code>open</code> e <code>onClose</code> nella pagina. In <code>onConfirm</code> attiva subito <code>loading</code> se devi attendere. Chiudi dopo il successo. In caso di errore togli l’attesa, mostra un messaggio utile con <code>error</code> e consenti un nuovo tentativo.</> },
  ],
}
