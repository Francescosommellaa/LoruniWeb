import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './time-picker/Dimensioni'
import dimensioni from './time-picker/Dimensioni.tsx?raw'
import { Esempio as Limiti } from './time-picker/Limiti'
import limiti from './time-picker/Limiti.tsx?raw'
import { Esempio as Disabilitato } from './time-picker/Disabilitato'
import disabilitato from './time-picker/Disabilitato.tsx?raw'
import { Esempio as Validazione } from './time-picker/Validazione'
import validazione from './time-picker/Validazione.tsx?raw'

export const timePickerGuide: ComponentGuide = {
  description: 'Usa Time Picker per scrivere un orario o sceglierlo sull’orologio.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Compact, Default, Touch e Large misurano 32, 40, 48 e 56 px in altezza. Touch è la misura predefinita.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'orologio', title: 'Orari disponibili',
      description: 'Prova un turno che attraversa la mezzanotte. Nell’orologio scegli prima l’ora, poi il gruppo di dieci minuti e infine il minuto.',
      ...fieldExample(Limiti, limiti) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'Tab salta i campi e i comandi dell’orologio. Restano visibili il valore o il segnaposto.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'validazione', title: 'Validazione',
      description: 'Nel campo obbligatorio prova un orario incompleto e verifica la scelta. Correggi poi l’orario da rivedere.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Time Picker per un solo orario di 24 ore. Per la data affianca Date Picker e assegna a ogni campo una propria etichetta.' },
    { label: 'Valore', text: <>Usa <code>HH:mm</code> per <code>value</code> e <code>defaultValue</code>. Puoi scrivere quattro cifre o incollare l’orario con i due punti.</> },
    { label: 'Limiti', text: <><code>minTime</code> e <code>maxTime</code> includono gli estremi. Per superare la mezzanotte usa <code>allowOvernight</code>. Gli intervalli di <code>minuteStep</code> ripartono a ogni ora.</> },
    { label: 'Modulo', text: <>Solo un orario valido e confermato partecipa al modulo. Usa <code>required</code> se serve una scelta ed <code>errorMessage</code> per spiegarne i vincoli.</> },
    { label: 'Tastiera', text: 'Apri con la freccia giù. Conferma il testo con Invio o esci dal campo. Esc annulla la modifica.' },
  ],
}
