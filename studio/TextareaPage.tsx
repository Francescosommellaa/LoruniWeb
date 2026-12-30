import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './textarea/Dimensioni'
import dimensioni from './textarea/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './textarea/Disabilitato'
import disabilitato from './textarea/Disabilitato.tsx?raw'
import { Esempio as Indirizzo } from './textarea/Indirizzo'
import indirizzo from './textarea/Indirizzo.tsx?raw'
import { Esempio as Validazione } from './textarea/Validazione'
import validazione from './textarea/Validazione.tsx?raw'
import { Esempio as SolaLettura } from './textarea/SolaLettura'
import solaLettura from './textarea/SolaLettura.tsx?raw'

export const textareaGuide: ComponentGuide = {
  description: 'Usa Textarea per un testo su più righe, come una ricetta o un messaggio.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Aggiungi un ingrediente per riga. Il campo cresce da due a cinque righe, poi puoi scorrere il testo.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'Il testo e il conteggio restano visibili. Tab salta entrambi i campi.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'indirizzo', title: 'Compilazione automatica',
      description: 'Prova un indirizzo di fantasia su più righe. Il conteggio si aggiorna anche quando il browser completa il campo.',
      ...fieldExample(Indirizzo, indirizzo) },
    { id: 'validazione', title: 'Validazione',
      description: 'Scrivi meno di dieci caratteri e premi Tab. Completa il messaggio e ripeti la verifica.',
      ...fieldExample(Validazione, validazione) },
    { id: 'sola-lettura', title: 'Sola lettura',
      description: 'Scorri la ricetta, seleziona un passaggio e copialo.',
      ...fieldExample(SolaLettura, solaLettura) },
  ],
  practices: [
    { label: 'Scelta del campo', text: <>Per una sola riga usa Input. Per un testo lungo scegli <code>minRows</code> e <code>maxRows</code> in base allo spazio. I valori iniziali sono 3 e 8.</> },
    { label: 'Etichetta', text: <>Usa <code>label</code> per il nome e <code>helperText</code> per le istruzioni. Lascia al browser la selezione del testo.</> },
    { label: 'Valore', text: <>Usa <code>defaultValue</code> per il testo iniziale oppure <code>value</code> con <code>onChange</code>. Imposta <code>autoComplete</code> in base al dato richiesto.</> },
    { label: 'Messaggi', text: <><code>showCount</code> indica la lunghezza. Verifica <code>minLength</code> e <code>maxLength</code> prima di comunicare un esito con <code>validation</code>.</> },
    { label: 'Disponibilità', text: <>Con <code>readOnly</code> puoi ancora raggiungere il testo e copiarlo. Con <code>disabled</code> il campo è escluso dal focus e dal modulo.</> },
  ],
}
