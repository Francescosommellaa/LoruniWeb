import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './combobox/Dimensioni'
import dimensioni from './combobox/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './combobox/Disabilitato'
import disabilitato from './combobox/Disabilitato.tsx?raw'
import { Esempio as Stati } from './combobox/Stati'
import stati from './combobox/Stati.tsx?raw'
import { Esempio as Validazione } from './combobox/Validazione'
import validazione from './combobox/Validazione.tsx?raw'

export const comboboxGuide: ComponentGuide = {
  description: 'Usa Combobox per cercare e scegliere una voce in un elenco lungo.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Compact, Default, Touch e Large misurano 32, 40, 48 e 56 px in altezza. Touch è la misura predefinita.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'La scelta resta visibile. Tab salta il campo e il comando di apertura.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'caricamento', title: 'Caricamento ed elenco vuoto',
      description: 'Prova due ricerche in rapida successione. In Abbinamento puoi leggere perché l’elenco è vuoto.',
      ...fieldExample(Stati, stati) },
    { id: 'validazione', title: 'Validazione',
      description: 'Correggi il vino. In Prodotto prova «am» e premi la freccia destra. Per confermare il suggerimento premi Invio prima di verificare.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Select per un elenco breve e MultiSelect per combinare più scelte. Se la persona può scrivere una risposta libera, usa Input.' },
    { label: 'Ricerca', text: <>Descrivi cosa cercare con <code>placeholder</code>. Il filtro ignora accenti e maiuscole. Aggiungi sinonimi con <code>keywords</code> oppure personalizza <code>filter</code>.</> },
    { label: 'Valore', text: <>Tieni separati il testo digitato in <code>inputValue</code> e la scelta confermata in <code>value</code>. Solo quest’ultima soddisfa <code>required</code> e partecipa al modulo.</> },
    { label: 'Risultati', text: <>Con <code>loadOptions</code> conta l’ultima ricerca. Distingui l’attesa da un catalogo vuoto e da una ricerca senza risultati.</> },
    { label: 'Tastiera', text: 'Le frecce verticali spostano il focus nell’elenco. Invio conferma la voce attiva. Esc e Tab ripristinano l’ultima scelta.' },
  ],
}
