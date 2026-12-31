import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './range-slider/Dimensioni'
import dimensioni from './range-slider/Dimensioni.tsx?raw'
import { Esempio as Estremi } from './range-slider/Estremi'
import estremi from './range-slider/Estremi.tsx?raw'
import { Esempio as Continuo } from './range-slider/Continuo'
import continuo from './range-slider/Continuo.tsx?raw'
import { Esempio as Disabilitato } from './range-slider/Disabilitato'
import disabilitato from './range-slider/Disabilitato.tsx?raw'
import { Esempio as Regolazioni } from './range-slider/Regolazioni'
import regolazioni from './range-slider/Regolazioni.tsx?raw'
import './slider-page.css'

export const rangeSliderGuide: ComponentGuide = {
  description: 'Usa RangeSlider per scegliere un intervallo spostando due cursori sulla stessa traccia.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Le tracce Compact, Default, Touch e Large misurano 16, 20, 24 e 32 px in altezza.',
      ...fieldExample(Dimensioni, dimensioni) },
    { id: 'estremi', title: 'Estremi coincidenti',
      description: 'Quando le due prese coincidono, la direzione del gesto determina quale estremo cambia.',
      ...fieldExample(Estremi, estremi) },
    { id: 'continuo', title: 'Regolazione continua',
      description: 'Trascina la presa senza scatti. Il valore resta accessibile anche quando la cifra è nascosta.',
      ...fieldExample(Continuo, continuo) },
    { id: 'disabled', title: 'Controlli disabilitati',
      description: 'I valori restano visibili. Il trascinamento e la pressione sulla traccia non li modificano.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'regolazioni', title: 'Regolazioni',
      description: 'Cambia l’intensità e osserva il valore confermato al rilascio. Prova anche i decimi di grado e ripristina le impostazioni.',
      ...fieldExample(Regolazioni, regolazioni) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Per un valore singolo usa Slider. Se entrambi gli estremi devono essere precisi, usa due Number Input con etichette distinte.' },
    { label: 'Etichetta', text: <>Indica cosa regoli con <code>label</code>. Usa <code>formatValue</code> per mostrare e annunciare la stessa unità su entrambi gli estremi.</> },
    { label: 'Valore', text: <>Passa una coppia ordinata a <code>value</code> o <code>defaultValue</code>. La pressione sulla traccia muove il cursore più vicino.</> },
    { label: 'Conferma', text: <><code>onValueChange</code> aggiorna la coppia durante il gesto e <code>onValueCommit</code> la conferma al termine. Leggi i due numeri con <code>FormData.getAll</code> sullo stesso nome.</> },
    { label: 'Tastiera', text: 'Tab raggiunge prima il minimo e poi il massimo. Le frecce, Home e Fine rispettano il limite imposto dall’altro estremo.' },
  ],
}
