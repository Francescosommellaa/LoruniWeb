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
      description: 'Scrivi Luna-07 per abilitare il pulsante. Puoi provare anche con Invio. La ricetta è di esempio.',
      ...sample(Base, base),
    },
    {
      id: 'errore', title: 'Con errore',
      description: 'Sostituisci la t iniziale con una T maiuscola. Il messaggio scompare appena il nome coincide.',
      ...sample(Errore, errore),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      description: 'Completa il primo nome. Il secondo campo conserva il testo, ma resta escluso dalla modifica e dal percorso di Tab.',
      ...sample(Disabilitato, disabilitato),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Usa il campo se devi mostrare anche un elenco di elementi coinvolti o un riepilogo. Per una conferma in una finestra usa Destructive Action Modal.' },
    { label: 'Testo da scrivere', text: <>Passa il nome completo a <code>verificationPhrase</code>. Usa <code>verificationLabel</code> per dire di quale nome si tratta. Se manca un nome univoco, scegli una breve frase con un verbo.</> },
    { label: 'Confronto', text: <>Gestisci <code>value</code> e <code>onChange</code> nella pagina. Scegli una frase non vuota su una sola riga. Verifica la corrispondenza esatta prima di abilitare il pulsante e al momento dell’invio. Spazi e maiuscole contano.</> },
    { label: 'Errore', text: <>Indica in <code>error</code> quale nome correggere. Se conosci il messaggio, passalo anche a <code>reserveError</code> per riservargli spazio.</> },
    { label: 'Focus', text: <>L’etichetta visibile dà il nome al campo. Usa <code>ref</code> per riportare il focus al testo. Con <code>readOnly</code> puoi ancora selezionarlo e copiarlo. Con <code>disabled</code> il campo resta fuori dall’invio.</> },
  ],
}
