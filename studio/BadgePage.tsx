import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Varianti } from './badge/Varianti'
import varianti from './badge/Varianti.tsx?raw'
import { Esempio as Evidenza } from './badge/Evidenza'
import evidenza from './badge/Evidenza.tsx?raw'
import { Esempio as Dimensioni } from './badge/Dimensioni'
import dimensioni from './badge/Dimensioni.tsx?raw'
import { Esempio as Icone } from './badge/Icone'
import icone from './badge/Icone.tsx?raw'
import { Esempio as Percorso } from './badge/Percorso'
import percorso from './badge/Percorso.tsx?raw'
import { Esempio as Stato } from './badge/Stato'
import stato from './badge/Stato.tsx?raw'

function sample(Example: typeof Varianti, source: string) {
  return {
    demo: <Cursor enabled buttonStates><div className="example-row"><Example /></div></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const badgeGuide: ComponentGuide = {
  description: 'Segnala una novità, una categoria o uno stato con una breve etichetta.',
  examples: [
    {
      id: 'varianti', title: 'Varianti',
      description: 'Usa il neutro per le categorie. Dai risalto a una novità solo se deve emergere nella pagina. Gli altri colori indicano uno stato.',
      ...sample(Varianti, varianti),
    },
    {
      id: 'evidenza', title: 'In evidenza',
      description: 'Scegli il fondo pieno per il dettaglio che vuoi far leggere per primo.',
      ...sample(Evidenza, evidenza),
    },
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'Confronta le tre taglie a parità di testo. La media è quella predefinita.',
      ...sample(Dimensioni, dimensioni),
    },
    {
      id: 'icone', title: 'Con icona',
      description: 'L’orologio si avvicina al bordo arrotondato. Lo spazio tra icona e testo resta uguale.',
      ...sample(Icone, icone),
    },
    {
      id: 'percorso', title: 'In un collegamento',
      description: 'La voce Carta e il badge formano un unico collegamento. Qui puoi provarlo senza lasciare la pagina.',
      ...sample(Percorso, percorso),
    },
    {
      id: 'stato', title: 'Cambio di stato',
      description: 'Cambia la disponibilità di un cocktail e premi di nuovo per ripristinarla.',
      ...sample(Stato, stato),
    },
  ],
  practices: [
    { label: 'Testo', text: 'Scrivi una o due parole accanto alla voce che descrivono. Lo stato deve essere chiaro anche senza colore.' },
    { label: 'Colore', text: <>Usa <code>neutral</code> per le categorie. Riserva <code>accent</code> a un dettaglio che merita attenzione. Per gli stati scegli <code>info</code>, <code>success</code>, <code>warning</code> o <code>error</code> con <code>variant</code>. Riserva <code>solid</code> al dettaglio più importante.</> },
    { label: 'Misura', text: <>Adatta <code>size</code> al testo vicino. Le taglie sono <code>small</code>, <code>medium</code> e <code>large</code>.</> },
    { label: 'Icona', text: <>Con <code>icon</code> aggiungi un simbolo decorativo. Se è rotondo, attiva <code>circularIcon</code>.</> },
    { label: 'Interazione', text: 'Badge informa. Affida il percorso a NavigationLink, un comando a Button e una scelta tra più criteri a Filtri.' },
    { label: 'Aggiornamenti', text: <>Per annunciare il nuovo stato usa <code>output</code>. Se basta un punto colorato accanto a un testo già presente, scegli Status Dot.</> },
  ],
}
