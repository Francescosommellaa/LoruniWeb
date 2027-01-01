import type * as Bindings from './Bindings'
import source from './Bindings.tsx?raw'

type Binding = keyof typeof Bindings
type Usage = [binding: Binding, description: string]

// The path also identifies the live example. One binding can serve several gestures.
const usage: Record<string, Usage> = {
  'button/varianti': ['Onda', 'Button e NavigationLink condividono Wave. Qui il passaggio del mouse attiva l’onda sulla superficie. Per i comandi usa Button o NavigationLink, che montano Wave per le varianti attive. Button gestisce anche il rilascio tramite useWave.'],
  'checkbox/dimensioni': ['Casella', 'Checkbox e Radio Button usano choicePress sul contenitore. Richiama rebound solo sul segno che cambia.'],
  'radio-button/dimensioni': ['Nucleo', 'Radio Button aggiunge motion-core al nucleo. Il campo selezionato guida la crescita, quello uscente conserva il proprio rientro.'],
  'switch/base': ['Scatto', 'Switch passa a snapSwitch la posizione precedente e quella nuova, zero o uno. Il limite contiene il rimbalzo entro i bordi.'],
  'switch/tema': ['Scatto', 'Choice Switch usa la stessa corsa dello Switch. Per tre posizioni passa 0, 0.5 oppure 1.'],
  'slider/continuo': ['Rimbalzo', 'Slider e RangeSlider richiamano rebound sulla presa al rilascio. Il valore continua a seguire direttamente il puntatore.'],
  'action-button/menu': ['Menu', 'Action Button usa MotionGlyph con menu. Cambia aria-expanded sul pulsante per invertire la trasformazione delle tre linee.'],
  'action-button/dots-menu': ['Menu', 'Action Button e Breadcrumbs usano la variante dots. Il pulsante gestisce apertura e tastiera, il glifo segue aria-expanded.'],
  'action-button/chiudi': ['Chiudi', 'Action Button mantiene la stessa croce anche in File Upload. Con removable e cancel puoi passare da rimozione ad annullamento.'],
  'action-button/password': ['Occhio', 'Action Button e Input collegano Eye allo stato del campo. Aggiorna insieme visible e il nome accessibile del comando.'],
  'action-button/contatore': ['Contatore', 'Action Button e Number Input usano rebound al termine della pressione. Scegli action-decrement per invertire il verso.'],
  'action-button/copia': ['Copia', 'Action Button usa MotionGlyph per i fogli. Attiva done solo dopo una copia riuscita. Il controllo decide quanto tenere la conferma.'],
  'collapse/default': ['Apri', 'Collapse e Mostra altro passano expanded a Reveal. Il contenuto misura la propria altezza. Se il focus è dentro, riportalo al comando prima di chiudere.'],
  'mostra-altro/base': ['Apri', 'Mostra altro colloca Reveal prima del comando. Riusa la stessa coppia di id e aria-controls e porta il focus alle righe aggiunte.'],
  'select/due-livelli': ['Lista', 'Select e Combobox passano a Exploration lo stato di apertura e l’id dell’opzione attiva. Mantieni le opzioni e la selezione nella lista.'],
  'multiselect/dimensioni': ['Lista', 'MultiSelect e Filtri impostano aria-selected sulle opzioni. Exploration sceglie la più vicina tra quelle visibili ed esclude le voci bloccate.'],
  'filtri/base': ['Salita', 'Filtri aggiunge motion-fade alla salita. Per mantenere il testo opaco come in Empty State usa soltanto motion-rise.'],
  'foglio/dettaglio': ['Bordo', 'Foglio usa motion-edge con il pannello nativo. Imposta --panel-origin sul bordo da cui parte. Per Modal rimuovi motion-edge e scegli una breve salita.'],
  'tooltip/comando': ['Suggerimento', 'Tooltip attiva data-shown dopo aver misurato la posizione. Imposta --panel-origin in funzione del lato del comando.'],
  'toast/base': ['Avviso', 'Toast e Tooltip condividono motion-panel. Per un avviso dal margine collega il pannello al popover e imposta lo spostamento iniziale.'],
  'banner/chiusura': ['Uscita', 'Banner usa motion-dismiss per chiudere la riga. afterFade attende la fine della dissolvenza anche in Toast e Action Button.'],
  'error/base': ['Ingresso', 'Error e Icon Circle applicano motion-scale al solo simbolo. Mantieni etichetta e spazio occupato fuori dal gesto.'],
  'feedback/in-linea': ['Rimbalzo', 'Feedback e Checkbox usano rebound sul segno. Quando la scelta cambia, attiva solo il nuovo indicatore.'],
  'number-input/contatore': ['Quantita', 'Number Input chiama stepNumber dopo la variazione. Il segno della differenza sceglie la direzione e la cifra resta leggibile.'],
  'shaker/pulsante': ['Scossa', 'Shaker usa motion-shake sul simbolo. Montalo durante l’attesa e rimuovilo alla risposta, lasciando ferma l’etichetta.'],
  'status-dot/passaggi': ['Pulsazione', 'Status Dot associa la chiave di Pulse allo stato. repeatOnEntry impedisce la ripartenza di un ciclo interrotto.'],
  'skeleton/contenuto': ['Trama', 'Skeleton monta Shimmer in un contenitore con dimensioni stabili. Condivide repeatOnEntry con Pulse e mantiene la propria trama di fumo.'],
  'misura/attesa': ['Attesa', 'Misura applica data-pending al tracciato. Inserisci il simbolo SVG come figlio per ottenere i due giri di attesa.'],
  'progress-bar/soglie': ['Avanzamento', 'Progress Bar, Misura e Scia passano la proprietà da animare a motion-progress. Qui progress varia da 0 a 1.'],
  'navigation-link/menu-orizzontale': ['Linea', 'NavigationLink conta le colonne da uno. Inserisci Linea dopo i link della griglia. Passa la colonna corrente e quella sotto il puntatore.'],
  'cursor/gesti': ['Puntatore', 'Cursor usa animateCursor per la transizione fra simboli. Collega un solo gestore alla superficie e rimuovilo quando si smonta.'],
  'cursor/scena': ['Fumo', 'Scroller usa SmokePhoto sulle immagini. Per i video usa SmokeEffect accanto al media, nello stesso contenitore.'],
  'brace/scorrimento': ['Barra', 'Brace e le liste di Select usano la barra nativa. La classe brace adatta la presa al passaggio del mouse senza muovere il contenuto.'],
  'scroller/orizzontale-pulsanti': ['Scorrimento', 'Scroller e Action Button passano la posizione di arrivo a scrollToStep. Prima del passo interrompi la rotella. Per l’asse verticale passa true come terzo argomento.'],
}

export const shared: Record<string, Usage> = {
  'Linea a larghezza variabile': ['Tratto', 'La navigazione del sito segue la larghezza del link sotto il puntatore o a fuoco. Il primo ingresso sfuma in posizione. Per le colonne di una griglia usa invece useSectionLine.'],
  'Ingresso in sequenza': ['Sequenza', 'Nella Home i contenuti data-enter entrano in ordine alla prima comparsa della sezione. Usa Sequenza dentro MotionProvider e limita il riferimento alla scena. Il ripristino del movimento non riavvia l’ingresso.'],
  'Copertine dei Fondamenti': ['Copertina', 'L’indice di Studio usa Cover con la voce da disegnare, per esempio colori, raggi o movimento. Applica motion-cover al link o al pulsante che riceve il passaggio del mouse.'],
  'Cambio di simbolo': ['Simboli', 'Video sovrappone i simboli di riproduzione, pausa e riavvio. Per altri simboli imposta data-visible sul singolo SVG.'],
  'Cambio di tinta': ['Tinta', 'Badge interpola solo le due tinte della variante. Passa insieme il colore del testo e quello del fondo.'],
  'Cambio di tema': ['Tema', 'Il selettore di Studio passa il comando di origine e la funzione che applica il nuovo tema. Usa una sola superficie di fumo per pagina.'],
  'Scorrimento di pagina': ['Testata', 'Studio e sito usano usePageScroll una sola volta per pagina. Inserisci il riferimento in fondo al contenitore della testata e del contenuto.'],
  'Focus e selezione del testo': ['Lettura', 'Monta una sola volta Impulso Soft e Nebbia nella radice. Il primo segue il focus da tastiera, la seconda il margine della selezione nativa.'],
  'Cambio immagine': ['Immagine', 'Avatar usa motion-crossfade. Su due livelli sovrapposti imposta data-visible in base al caricamento dell’immagine.'],
  'Cambio di superficie': ['Superficie', 'Griglia applica motion-surface alla cella. Lascia al contenitore la decisione sul colore finale.'],
}

const styles: Partial<Record<Binding, string[]>> = {
  Onda: ['ControlSurface'], Casella: ['Checkbox'], Nucleo: ['RadioButton'],
  Menu: ['ActionButton'], Chiudi: ['ActionButton'], Occhio: ['ActionButton'],
  Contatore: ['ActionButton'], Copia: ['ControlSurface', 'ActionButton'],
  Puntatore: ['cursor/cursor'], Testata: ['PageScroll'],
  Apri: ['Collapse'], Lista: ['Select'], Barra: ['Brace'],
}

// Keep snippets copyable under src/ and checked by TypeScript alongside the live applications.
const [header, ...blocks] = source.split(/^export function /m)
const imports = header.match(/^import .*$/gm) ?? []

export function recipe(key: string) {
  const [name, description] = usage[key] ?? shared[key]
  const block = blocks.find(part => part.startsWith(name + '('))
  if (!block) throw Error('Esempio di riuso assente · ' + name)
  const identifiers = new Set(block.match(/\w+/g))
  const lines = ["import './motion/index.css'"]
  for (const sheet of styles[name] ?? []) lines.push("import './components/" + sheet + ".css'")
  for (const line of imports) {
    const [, names, path] = line.match(/^import \{ (.*) \} from '(.+)'$/)!
    const used = names.split(', ').filter(item => identifiers.has(item.replace('type ', '')))
    if (used.length) lines.push("import { " + used.join(', ') + " } from '" + path.replace('../../src/', './') + "'")
  }
  return { description, code: lines.join('\n') + '\n\nexport function ' + block.trim() }
}
