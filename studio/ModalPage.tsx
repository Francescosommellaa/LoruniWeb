import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './modal/Base'
import base from './modal/Base.tsx?raw'
import { Esempio as Scorrimento } from './modal/Scorrimento'
import scorrimento from './modal/Scorrimento.tsx?raw'
import { Esempio as Singola } from './modal/Singola'
import singola from './modal/Singola.tsx?raw'
import { Esempio as Disabilitate } from './modal/Disabilitate'
import disabilitate from './modal/Disabilitate.tsx?raw'
import { Esempio as Riquadro } from './modal/Riquadro'
import riquadro from './modal/Riquadro.tsx?raw'
import { Esempio as Focus } from './modal/Focus'
import focus from './modal/Focus.tsx?raw'
import { Esempio as Campo } from './modal/Campo'
import campo from './modal/Campo.tsx?raw'
import { Esempio as Mobile } from './modal/Mobile'
import mobile from './modal/Mobile.tsx?raw'
import { Esempio as Elenco } from './modal/Elenco'
import combobox from './modal/Elenco.tsx?raw'
import { Esempio as Notifica } from './modal/Notifica'
import toast from './modal/Notifica.tsx?raw'

function sample(Example: typeof Campo, source: string) {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row" onKeyDown={event => {
        // The Studio search shortcut must not open another dialog over the example.
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' &&
          (event.target as Element).closest('dialog:modal')) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}>
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const modalGuide: ComponentGuide = {
  description: 'Metti in pausa la pagina per chiedere una scelta o mostrare un messaggio che richiede attenzione.',
  examples: [
    {
      id: 'base', title: 'Di base',
      description: 'Scegli il cocktail per la degustazione. Se annulli, resta quello di partenza.',
      ...sample(Base, base),
    },
    {
      id: 'scorrimento', title: 'Titolo e azioni fisse',
      description: 'Scorri le note fino a Tramonto. Il titolo e il pulsante Fine restano visibili.',
      ...sample(Scorrimento, scorrimento),
    },
    {
      id: 'singola', title: 'Una sola azione',
      description: 'Per un messaggio da leggere basta un solo pulsante.',
      ...sample(Singola, singola),
    },
    {
      id: 'disabilitate', title: 'Azioni disabilitate',
      description: 'Seleziona Luna per abilitare Aggiungi. Puoi sempre annullare la scelta.',
      ...sample(Disabilitate, disabilitate),
    },
    {
      id: 'riquadro', title: 'Contenuto in riquadro',
      description: 'Raggruppa le informazioni sul cocktail in una superficie interna.',
      ...sample(Riquadro, riquadro),
    },
    {
      id: 'focus', title: 'Focus iniziale',
      description: 'Apri con Invio. Il focus parte da Annulla, così un secondo Invio lascia invariato il bicchiere.',
      ...sample(Focus, focus),
    },
    {
      id: 'campo', title: 'Focus sul campo',
      description: 'Scrivi subito il nuovo nome. Chiudi con Esc per scartare la modifica.',
      ...sample(Campo, campo),
    },
    {
      id: 'mobile', title: 'Campi su mobile',
      description: 'Su uno schermo stretto il pannello sale dal basso. Tocca un campo per iniziare a scrivere.',
      ...sample(Mobile, mobile),
    },
    {
      id: 'combobox', title: 'Focus su Combobox',
      description: 'Il campo riceve il focus con la lista chiusa. Digita o premi la freccia in giù per vedere le opzioni.',
      ...sample(Elenco, combobox),
    },
    {
      id: 'toast', title: 'Notifica e focus',
      description: 'Mostra la notifica e premi Tab per raggiungere il comando che la chiude. Il dialogo resta aperto.',
      ...sample(Notifica, toast),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Usa Modal per una decisione breve. Scegli Foglio se serve consultare anche la pagina. Per le azioni irreversibili usa Destructive Action Modal.' },
    { label: 'Contenuto', text: <>Assegna un titolo preciso con <code>title</code>. Spiega subito cosa cambierà. Usa <code>inset</code> per raccogliere i dettagli in un riquadro.</> },
    { label: 'Azioni', text: <>In <code>actions</code> indica l’esito sul pulsante principale. Mantieni disponibile una via d’uscita. Applica le modifiche solo alla conferma e poi chiama la funzione di chiusura.</> },
    { label: 'Tastiera', text: <>Il focus parte dal titolo. Passa un riferimento a <code>initialFocus</code> per scegliere un controllo. Tab resta nel dialogo. Esc chiude prima un eventuale elenco aperto, poi il dialogo.</> },
    { label: 'Ritorno', text: <>Chiudi con la X, un clic sullo sfondo o Esc. Il focus torna al pulsante di apertura. Usa <code>onOpen</code> per ripartire dall’ultima scelta confermata.</> },
  ],
}
