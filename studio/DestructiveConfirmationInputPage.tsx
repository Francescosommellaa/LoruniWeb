import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './destructive-confirmation-input/Base'
import base from './destructive-confirmation-input/Base.tsx?raw'
import { Esempio as Errore } from './destructive-confirmation-input/Errore'
import errore from './destructive-confirmation-input/Errore.tsx?raw'
import { Esempio as Disabilitato } from './destructive-confirmation-input/Disabilitato'
import disabilitato from './destructive-confirmation-input/Disabilitato.tsx?raw'
import './destructive-confirmation-input.css'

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

export const confirmationInputGuide: ComponentGuide = {
  description: 'Chiedi di riscrivere il nome esatto dell’elemento quando la conferma fa parte di una pagina più ampia.',
  examples: [
    {
      id: 'base', title: 'Base',
      description: 'Scrivi Luna-07 per abilitare il pulsante. Cancella il nome per vedere l’errore, poi riscrivilo e premi Invio. La ricetta è di esempio.',
      ...sample(Base, base),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      description: 'Il campo conserva il testo già digitato. Non puoi modificarlo e il tasto Tab lo salta.',
      ...sample(Disabilitato, disabilitato),
    },
    {
      id: 'errore', title: 'Con errore',
      description: 'Sostituisci la t iniziale con una T maiuscola. Il messaggio scompare appena il nome coincide.',
      ...sample(Errore, errore),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Usa il campo se devi mostrare anche un elenco di elementi coinvolti o un riepilogo. Per una conferma in una finestra usa Destructive Action Modal.' },
    { label: 'Testo da scrivere', text: <>Passa il nome completo a <code>verificationPhrase</code>. Usa <code>verificationLabel</code> per dire di quale nome si tratta. Se manca un nome univoco, scegli una breve frase con un verbo.</> },
    { label: 'Confronto', text: <>Gestisci <code>value</code> e <code>onChange</code> nella pagina. Scegli una frase non vuota su una sola riga. Verifica la corrispondenza esatta prima di abilitare il pulsante e al momento dell’invio. Spazi e maiuscole contano.</> },
    { label: 'Errore', text: <>Quando cancelli il testo, la frase ricompare in corsivo. Usa <code>error</code> per segnalare la cancellazione e <code>reserveError</code> per riservare spazio al messaggio. Lascia il campo senza errori all’apertura e dopo la conferma.</> },
    { label: 'Focus', text: <>L’etichetta visibile dà il nome al campo. Usa <code>ref</code> per riportare il focus al testo. Con <code>readOnly</code> puoi ancora selezionarlo e copiarlo. Con <code>disabled</code> il campo resta fuori dall’invio.</> },
  ],
}
