import { Preview, type Sample } from './split-button/Preview'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './split-button/Base'
import base from './split-button/Base.tsx?raw'
import { Esempio as Allineamento } from './split-button/Allineamento'
import allineamento from './split-button/Allineamento.tsx?raw'
import { Esempio as Icona } from './split-button/Icona'
import icona from './split-button/Icona.tsx?raw'
import { Esempio as Prefisso } from './split-button/Prefisso'
import prefisso from './split-button/Prefisso.tsx?raw'
import { Esempio as Disabilitato } from './split-button/Disabilitato'
import disabilitato from './split-button/Disabilitato.tsx?raw'
import './split-button/page.css'

function sample(id: string, Example: Sample, source: string) {
  return {
    id,
    demo: <Preview Example={Example} id={id} />,
    code: source.replace('../../src/components/', './components/').trim(),
  }
}

export const splitButtonGuide: ComponentGuide = {
  description: 'Affianca a un’azione frequente un menu con le sue varianti.',
  examples: [
    {
      title: 'Dimensioni e varianti',
      description: 'Premi Salva oppure apri il menu con la freccia. La prima voce esegue la stessa azione.',
      ...sample('base', Base, base),
    },
    {
      title: 'Allineamento del menu',
      description: 'Apri i due menu e confronta il bordo da cui si espandono.',
      ...sample('allineamento', Allineamento, allineamento),
    },
    {
      title: 'Solo icona',
      description: 'Il primo pulsante simula la copia della pagina. Gli appunti restano invariati.',
      ...sample('icona', Icona, icona),
    },
    {
      title: 'Icona e testo',
      ...sample('prefisso', Prefisso, prefisso),
    },
    {
      title: 'Disabilitato',
      description: 'Salva e la freccia restano visibili. Tab salta entrambi i pulsanti e il menu resta chiuso.',
      ...sample('disabled', Disabilitato, disabilitato),
    },
  ],
  practices: [
    { label: 'Scelta', text: 'Usa Button per una sola azione e Split Button per aggiungere da una a quattro alternative correlate. La variante predefinita è Secondary. Tieni separate le azioni distruttive.' },
    { label: 'Azione principale', text: <>Definisci <code>label</code> e <code>onSelect</code> una volta sola. Inserisci in <code>items</code> solo le alternative. La scelta lascia invariato il comando principale.</> },
    { label: 'Posizione', text: <>Il menu parte dal bordo sinistro. Vicino al margine destro usa <code>menuAlignment="bottom-end"</code>.</> },
    { label: 'Nomi accessibili', text: <>Con <code>iconOnly</code> il nome del pulsante resta <code>label</code>. Per la freccia indica quali opzioni apre in <code>menuButtonLabel</code>.</> },
    { label: 'Disponibilità', text: <>Usa <code>disabled</code> quando il comando e tutte le alternative sono indisponibili. Se è bloccata una sola voce, disabilita solo quella in <code>items</code>.</> },
    { label: 'Tastiera', text: 'Quando il comando è disponibile, Tab raggiunge entrambi i pulsanti. Sulla freccia premi ↓ o ↑ per aprire il menu sulla prima o sull’ultima voce. Conferma con Invio o Spazio. Esc richiude il menu e riporta il focus sulla freccia.' },
  ],
}
