import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './radio-button/Dimensioni'
import dimensioni from './radio-button/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './radio-button/Disabilitato'
import disabilitato from './radio-button/Disabilitato.tsx?raw'
import { Esempio as Validazione } from './radio-button/Validazione'
import validazione from './radio-button/Validazione.tsx?raw'

export const radioButtonGuide: ComponentGuide = {
  description: 'Usa Radio Button per scegliere una sola opzione tra poche alternative visibili.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Confronta Compact, Default, Touch e Large. Prova a cambiare la scelta con le frecce.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Gruppi disabilitati',
      description: 'La scelta resta visibile. Tab salta tutte le opzioni dei gruppi bloccati.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'validazione', title: 'Validazione',
      description: 'Scegli un tumbler e premi Verifica senza selezionare il ghiaccio. Usa le frecce per saltare Tritato.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Per più scelte usa Checkbox. Se le opzioni sono molte, usa Select o Combobox.' },
    { label: 'Etichetta', text: <>Dai un nome al gruppo e a ogni opzione. Usa <code>orientation="horizontal"</code> per testi brevi che possono andare a capo.</> },
    { label: 'Valore', text: <>Usa valori distinti nello stesso gruppo. Scegli <code>defaultValue</code> oppure <code>value</code> con <code>onValueChange</code>.</> },
    { label: 'Modulo', text: <>Assegna un <code>name</code> diverso a ogni gruppo. Applica <code>required</code> al gruppo e descrivi l’errore una sola volta con <code>errorMessage</code>.</> },
    { label: 'Tastiera', text: 'Tab raggiunge il gruppo. Spazio seleziona l’opzione e le frecce cambiano scelta tra quelle disponibili.' },
  ],
}
