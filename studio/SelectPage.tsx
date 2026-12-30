import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './select/Dimensioni'
import dimensioni from './select/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './select/Disabilitato'
import disabilitato from './select/Disabilitato.tsx?raw'
import { Esempio as Stati } from './select/Stati'
import stati from './select/Stati.tsx?raw'
import { Esempio as Validazione } from './select/Validazione'
import validazione from './select/Validazione.tsx?raw'

export const selectGuide: ComponentGuide = {
  description: 'Usa Select per scegliere una voce da un elenco breve. Per cercare digitando usa Combobox.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Compact, Default, Touch e Large misurano 32, 40, 48 e 56 px in altezza. Touch è la misura predefinita.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'La lingua resta visibile. Il menu non si apre e Tab salta il campo.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'caricamento', title: 'Caricamento ed elenco vuoto',
      description: 'Apri Sede durante l’attesa, poi mostra le opzioni. In Reparto puoi leggere perché l’elenco è vuoto.',
      ...fieldExample(Stati, stati) },
    { id: 'validazione', title: 'Validazione',
      description: 'Cambia turno per correggere l’errore. Premi Verifica senza scegliere un ruolo, poi selezionane uno. Con le frecce salti Responsabile. Ripristina cancella la scelta.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Select per una sola opzione. Per combinare più voci scegli MultiSelect.' },
    { label: 'Opzioni', text: <>Assegna a ogni voce di <code>options</code> un valore univoco e un’etichetta. Raggruppa le voci correlate su un solo livello.</> },
    { label: 'Valore', text: <>Usa <code>defaultValue</code> per la scelta iniziale oppure <code>value</code> con <code>onValueChange</code>. Con <code>clearable</code> puoi tornare al segnaposto.</> },
    { label: 'Modulo', text: <>Usa <code>name</code> per il valore e <code>required</code> per richiedere una scelta. Spiega l’errore con <code>errorMessage</code>. Disabilita una sola voce se le altre restano disponibili.</> },
    { label: 'Tastiera', text: 'Apri con Invio o Spazio. Premi una lettera per raggiungere una voce per iniziale. Le frecce spostano il focus, Invio conferma ed Esc chiude senza cambiare la scelta.' },
  ],
}
