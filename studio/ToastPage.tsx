import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { Esempio as Base } from './toast/Base'
import base from './toast/Base.tsx?raw'
import { Esempio as Righe } from './toast/Righe'
import righe from './toast/Righe.tsx?raw'
import { Esempio as Testo } from './toast/Testo'
import jsx from './toast/Testo.tsx?raw'
import { Esempio as Rimando } from './toast/Rimando'
import link from './toast/Rimando.tsx?raw'
import { Esempio as Persistente } from './toast/Persistente'
import persistente from './toast/Persistente.tsx?raw'
import { Esempio as Azione } from './toast/Azione'
import azione from './toast/Azione.tsx?raw'
import { Esempio as Annulla } from './toast/Annulla'
import annulla from './toast/Annulla.tsx?raw'
import { Esempio as Successo } from './toast/Successo'
import successo from './toast/Successo.tsx?raw'
import { Esempio as Avviso } from './toast/Avviso'
import avviso from './toast/Avviso.tsx?raw'
import { Esempio as Errore } from './toast/Errore'
import errore from './toast/Errore.tsx?raw'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates><div className="example-row"><Example /></div></Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const toastGuide: ComponentGuide = {
  description: 'Comunica l’esito di un’azione senza interrompere chi sta usando la pagina.',
  examples: [
    {
      id: 'base', title: 'Messaggio semplice',
      ...sample(Base, base),
    },
    {
      id: 'righe', title: 'Più righe',
      ...sample(Righe, righe),
    },
    {
      id: 'jsx', title: 'Testo formattato',
      ...sample(Testo, jsx),
    },
    {
      id: 'link', title: 'Con link',
      description: 'Il collegamento si può provare senza uscire dall’esempio.',
      ...sample(Rimando, link),
    },
    {
      id: 'persistente', title: 'Carte sovrapposte',
      description: 'Premi tre volte il pulsante. Ogni nuova carta si aggiunge davanti alle altre. Prova a chiudere quella al centro.',
      ...sample(Persistente, persistente),
    },
    {
      id: 'azione', title: 'Con azione',
      description: 'Scegli Mostra per leggere gli ingredienti nella notifica.',
      ...sample(Azione, azione),
    },
    {
      id: 'annulla', title: 'Annullamento',
      description: 'Rimuovi Luna dai preferiti e scegli Annulla per aggiungerlo di nuovo.',
      ...sample(Annulla, annulla),
    },
    {
      id: 'successo', title: 'Conferma',
      ...sample(Successo, successo),
    },
    {
      id: 'avviso', title: 'Avviso',
      ...sample(Avviso, avviso),
    },
    {
      id: 'errore', title: 'Errore',
      ...sample(Errore, errore),
    },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Mostra un solo messaggio a operazione conclusa. Lascia gli errori di compilazione vicino al campo e le istruzioni indispensabili nella pagina.' },
    { label: 'Testo', text: 'Nomina ciò che è cambiato. Se qualcosa va storto, indica il passo successivo. Scegli la variante in base all’esito per chi legge.' },
    { label: 'Durata', text: 'Ogni notifica resta aperta finché la chiudi. La più recente è in primo piano. Se le carte superano lo spazio disponibile, scorri per ritrovare le precedenti.' },
    { label: 'Azione', text: 'Offri una sola azione facoltativa. Usa Annulla quando puoi ripristinare lo stato precedente. Lascia i percorsi principali sempre raggiungibili nella pagina.' },
    { label: 'Accessibilità', text: 'Il messaggio viene annunciato senza spostare il focus. Con Tab raggiungi il link o l’azione e il pulsante di chiusura. Esc chiude la carta con il focus o, se sei fuori dalla pila, la più recente.' },
  ],
}
