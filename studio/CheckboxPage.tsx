import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './checkbox/Dimensioni'
import dimensioni from './checkbox/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './checkbox/Disabilitato'
import disabilitato from './checkbox/Disabilitato.tsx?raw'
import { Esempio as Guarnizioni } from './checkbox/Guarnizioni'
import guarnizioni from './checkbox/Guarnizioni.tsx?raw'
import { Esempio as Validazione } from './checkbox/Validazione'
import validazione from './checkbox/Validazione.tsx?raw'
import './checkbox-page.css'

export const checkboxGuide: ComponentGuide = {
  description: 'Usa Checkbox per una scelta indipendente o per selezionare più opzioni dello stesso gruppo.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Prova Compact, Default, Touch e Large. Premi il quadrato o l’etichetta per cambiare la selezione.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Opzioni disabilitate',
      description: 'La casella conserva lo stato vuoto, selezionato o parziale. Tab salta le opzioni bloccate.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'gruppo', title: 'Selezione collettiva',
      description: 'Seleziona tutte le guarnizioni e poi toglile. Limone resta bloccato. Premi Verifica per controllare il gruppo e la conferma separatamente.',
      ...fieldExample(Guarnizioni, guarnizioni) },
    { id: 'validazione', title: 'Validazione',
      description: 'Togli il ghiaccio tritato per correggere la scelta.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Per una sola scelta tra più opzioni usa Radio Button. Per applicare subito un’impostazione usa Switch.' },
    { label: 'Etichetta', text: <>Descrivi ogni scelta con <code>label</code>. Per una precisazione usa <code>description</code>. Raggruppa le opzioni correlate sotto una legenda.</> },
    { label: 'Valore', text: <>Usa <code>defaultChecked</code> oppure <code>checked</code> con <code>onCheckedChange</code>. Il trattino di <code>indeterminate</code> indica una selezione parziale.</> },
    { label: 'Modulo', text: <>Conta solo le opzioni disponibili. Verifica il gruppo separatamente dalle caselle con <code>required</code>. Una casella disabilitata è esclusa dai dati.</> },
    { label: 'Tastiera', text: 'Raggiungi ogni opzione disponibile con Tab e usa Spazio per selezionarla o deselezionarla.' },
  ],
}
