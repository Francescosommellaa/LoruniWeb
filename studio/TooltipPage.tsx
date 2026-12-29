import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import './tooltip-page.css'
import { Esempio as Posizione } from './tooltip/Posizione'
import posizione from './tooltip/Posizione.tsx?raw'
import { Esempio as Immediato } from './tooltip/Immediato'
import immediato from './tooltip/Immediato.tsx?raw'
import { Esempio as Allineamento } from './tooltip/Allineamento'
import allineamento from './tooltip/Allineamento.tsx?raw'
import { Esempio as Contenuto } from './tooltip/Contenuto'
import contenuto from './tooltip/Contenuto.tsx?raw'
import { Esempio as Stato } from './tooltip/Stato'
import stato from './tooltip/Stato.tsx?raw'
import { Esempio as Comando } from './tooltip/Comando'
import comando from './tooltip/Comando.tsx?raw'
import { Esempio as Aspetto } from './tooltip/Aspetto'
import aspetto from './tooltip/Aspetto.tsx?raw'

function sample(Example: typeof Posizione, source: string) {
  return {
    demo: <Cursor enabled buttonStates><div className="example-row"><Example /></div></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const tooltipGuide: ComponentGuide = {
  description: 'Aggiungi un dettaglio utile vicino a un comando senza occupare spazio nella pagina.',
  examples: [
    {
      id: 'posizione', title: 'Posizione automatica',
      description: 'Passa il puntatore, usa Tab o tocca un ingrediente. Il suggerimento cerca spazio senza coprire gli altri pulsanti.',
      ...sample(Posizione, posizione),
    },
    {
      id: 'immediato', title: 'Senza attesa',
      description: 'Il testo appare appena il puntatore raggiunge il pulsante. Con Tab l’apertura è sempre immediata.',
      ...sample(Immediato, immediato),
    },
    {
      id: 'allineamento', title: 'Vicino ai bordi',
      description: 'Restringi la finestra. Il testo resta dentro lo schermo e la punta segue il pulsante.',
      ...sample(Allineamento, allineamento),
    },
    {
      id: 'contenuto', title: 'Testo formattato',
      ...sample(Contenuto, contenuto),
    },
    {
      id: 'stato', title: 'Stato',
      ...sample(Stato, stato),
    },
    {
      id: 'comando', title: 'Pulsante con icona',
      description: 'Aggiungi Luna ai preferiti e rimuovila con un secondo gesto.',
      ...sample(Comando, comando),
    },
    {
      id: 'aspetto', title: 'Punta e testo',
      ...sample(Aspetto, aspetto),
    },
  ],
  practices: [
    { label: 'Contenuto', text: 'Spiega un limite o una conseguenza in poche parole. Lascia sempre visibili le istruzioni indispensabili.' },
    { label: 'Controllo', text: <>Usa un elemento raggiungibile con Tab. Per la sola icona assegna un nome con <code>aria-label</code>. Il suggerimento aggiunge una descrizione.</> },
    { label: 'Interazione', text: 'Il puntatore può passare sul testo. Esc chiude il suggerimento e lascia il focus sul comando. Su touch il primo tocco attiva anche il comando.' },
    { label: 'Azioni', text: 'Tieni link e pulsanti fuori dal suggerimento. Per contenuti più lunghi usa una sezione espandibile.' },
  ],
}
