import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './multiselect/Dimensioni'
import dimensioni from './multiselect/Dimensioni.tsx?raw'
import { Esempio as Disabilitato } from './multiselect/Disabilitato'
import disabilitato from './multiselect/Disabilitato.tsx?raw'
import { Esempio as Pagine } from './multiselect/Pagine'
import pagine from './multiselect/Pagine.tsx?raw'
import { Esempio as Validazione } from './multiselect/Validazione'
import validazione from './multiselect/Validazione.tsx?raw'

export const multiSelectGuide: ComponentGuide = {
  description: 'Cerca e scegli più voci. A campo chiuso leggi i primi nomi e il totale. Apri Selezionate per ritrovare tutte le scelte.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Compact, Default, Touch e Large misurano 32, 40, 48 e 56 px in altezza. In Ghiaccio togli Cubetti e osserva come si separano le altre due scelte.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'Il contatore conserva il numero di scelte. Non puoi aprire il menu o cancellare le voci.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'caricamento', title: 'Caricamento ed elenco vuoto',
      description: 'Scegli un distillato per pagina e apri Selezionate per ritrovarli insieme. Abbinamenti mostra un elenco vuoto.',
      ...fieldExample(Pagine, pagine) },
    { id: 'validazione', title: 'Validazione',
      description: 'Aggiungi un bicchiere per poter togliere Coppa. In Cocktail scegli due voci. Il + si attenua sulle voci che non puoi aggiungere. Verifica e ripristina.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Per una sola scelta usa Combobox. Se le opzioni sono poche e devono restare visibili, usa Checkbox.' },
    { label: 'Valore', text: <>Passa un elenco di chiavi univoche a <code>defaultValue</code> oppure a <code>value</code> con <code>onValueChange</code>. Il modulo ripete <code>name</code> per ogni scelta.</> },
    { label: 'Limiti', text: <>Usa <code>minSelected</code> e <code>maxSelected</code>. Al massimo puoi ancora togliere una scelta. Un’opzione bloccata resta invariata.</> },
    { label: 'Azioni collettive', text: 'Seleziona risultati aggiunge tutte le voci disponibili nella pagina filtrata. Deseleziona tutte cancella anche le scelte delle altre pagine. Ogni azione compare solo quando puoi completarla.' },
    { label: 'Tastiera', text: 'La freccia destra completa il testo. Usa le frecce verticali e Invio per cambiare le scelte, Tab per raggiungere i comandi ed Esc per chiudere.' },
  ],
}
