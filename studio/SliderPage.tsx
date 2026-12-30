import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Dimensioni } from './slider/Dimensioni'
import dimensioni from './slider/Dimensioni.tsx?raw'
import { Esempio as Continuo } from './slider/Continuo'
import continuo from './slider/Continuo.tsx?raw'
import { Esempio as Disabilitato } from './slider/Disabilitato'
import disabilitato from './slider/Disabilitato.tsx?raw'
import { Esempio as Regolazioni } from './slider/Regolazioni'
import regolazioni from './slider/Regolazioni.tsx?raw'
import './slider-page.css'

export const sliderGuide: ComponentGuide = {
  description: 'Usa Slider per regolare un valore tra un minimo e un massimo.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'Le tracce Compact, Default, Touch e Large misurano 16, 20, 24 e 32 px in altezza.',
      ...fieldExample(Dimensioni, dimensioni) },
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
    { label: 'Scelta del campo', text: 'Per scegliere due estremi usa RangeSlider. Per inserire un numero preciso usa Number Input.' },
    { label: 'Etichetta', text: <>Indica cosa regoli con <code>label</code>. Usa <code>formatValue</code> per mostrare e annunciare la stessa unità di misura.</> },
    { label: 'Valore', text: <><code>step</code> imposta l’incremento. Le tacche di <code>marks</code> servono da riferimento e non impongono un passo.</> },
    { label: 'Conferma', text: <>Aggiorna il valore con <code>onValueChange</code>. Per applicarlo alla fine del gesto usa <code>onValueCommit</code>. Il modulo riceve il numero senza unità.</> },
    { label: 'Tastiera', text: 'Usa Tab per raggiungere il cursore, le frecce per regolarlo e Home o Fine per raggiungere gli estremi.' },
  ],
}
