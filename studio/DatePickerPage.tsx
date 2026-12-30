import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './date-picker/Dimensioni'
import dimensioni from './date-picker/Dimensioni.tsx?raw'
import { Esempio as Limiti } from './date-picker/Limiti'
import limiti from './date-picker/Limiti.tsx?raw'
import { Esempio as Disabilitato } from './date-picker/Disabilitato'
import disabilitato from './date-picker/Disabilitato.tsx?raw'
import { Esempio as Validazione } from './date-picker/Validazione'
import validazione from './date-picker/Validazione.tsx?raw'

export const datePickerGuide: ComponentGuide = {
  description: 'Usa Date Picker per scrivere una data o sceglierla dal calendario.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Compact, Default, Touch e Large misurano 32, 40, 48 e 56 px in altezza. Touch è la misura predefinita.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'calendario', title: 'Date disponibili',
      description: 'Prova il 14 febbraio 2024. Il primo campo accetta solo la scelta dal calendario, il secondo anche la digitazione.',
      ...fieldExample(Limiti, limiti) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'Tab salta i campi e i comandi del calendario. La data resta visibile anche nella modalità di sola selezione.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'validazione', title: 'Validazione',
      description: 'Nel campo obbligatorio prova il 29 febbraio di un anno bisestile e verifica la scelta. Correggi poi la data da rivedere.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: <>Usa <code>selectionOnly</code> se le date disponibili si capiscono meglio nel calendario. Con <code>locale</code> puoi cambiare la lingua dei nomi.</> },
    { label: 'Valore', text: <>Mostra il giorno prima del mese. Usa <code>YYYY-MM-DD</code> per <code>value</code> e <code>defaultValue</code>, senza conversioni di fuso orario.</> },
    { label: 'Limiti', text: <><code>minDate</code> e <code>maxDate</code> includono gli estremi. Escludi i singoli giorni con <code>isDateDisabled</code>.</> },
    { label: 'Modulo', text: <>Solo una data valida e confermata partecipa al modulo. Usa <code>required</code> se serve una scelta ed <code>errorMessage</code> per spiegarne i vincoli.</> },
    { label: 'Tastiera', text: 'Apri con la freccia giù. Usa mese e anno per spostarti, poi scegli il giorno. Invio conferma il testo valido ed Esc ripristina la data precedente.' },
  ],
}
