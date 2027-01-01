export type Family = {
  title: string
  gestures: [label: string, example: string, instruction: string][]
}

export const families: Family[] = [
  {
    title: 'Pressione e selezione',
    gestures: [
      ['Onda', 'button/varianti', 'Tieni premuto e rilascia. Il fronte parte dal centro in 560 ms. Dopo la conferma la spunta lascia spazio al testo.'],
      ['Casella', 'checkbox/dimensioni', 'Premi la casella o il testo. Il quadrato si comprime al 91% in 90 ms e rimbalza al rilascio in 340 ms.'],
      ['Nucleo', 'radio-button/dimensioni', 'Cambia opzione prima che il nucleo si fermi. Il precedente si ritira, quello nuovo supera di poco la misura finale.'],
      ['Scatto', 'switch/base', 'Inverti la scelta durante lo scatto. Il disco rimbalza entro la capsula e il tratto cambia direzione.'],
      ['Tre posizioni', 'switch/tema', 'Muovi la scelta con le frecce. Il disco segue le tre posizioni senza cambiare il tema dello Studio.'],
      ['Presa', 'slider/continuo', 'Trascina e rilascia. Il valore segue subito il puntatore. Solo la presa si comprime e rimbalza.'],
    ],
  },
  {
    title: 'Icone di comando',
    gestures: [
      ['Menu', 'action-button/menu', 'Apri e richiudi a metà gesto. Le linee si incrociano e tornano alla posizione di partenza.'],
      ['Puntini', 'action-button/dots-menu', 'Passa sui tre punti. Quello centrale sale e gli altri due formano una croce all’apertura.'],
      ['Chiusura', 'action-button/chiudi', 'Passa sulla croce per farla ruotare. Alla pressione si restringe. Puoi poi ripristinare la selezione.'],
      ['Occhio', 'action-button/password', 'Mostra e nascondi il testo. In 210 ms le palpebre si chiudono e la pupilla si ritira.'],
      ['Contatore', 'action-button/contatore', 'Tieni premuto per cambiare più volte la quantità. Il segno rimbalza una volta sola al rilascio.'],
      ['Copia', 'action-button/copia', 'Copia il testo. Solo a copia riuscita i fogli cedono il posto alla spunta per 900 ms.'],
    ],
  },
  {
    title: 'Apertura e contenuto',
    gestures: [
      ['Fisarmonica', 'collapse/default', 'Passa da una sezione all’altra. Il contenuto si apre in 270 ms e si richiude in 180 ms. La freccia anticipa il gesto.'],
      ['Mostra altro', 'mostra-altro/base', 'Espandi il testo e richiudilo a metà. L’altezza segue le righe visibili.'],
      ['Lista', 'select/due-livelli', 'Apri la lista e scegli un gruppo. Il pannello parte dal campo e vi rientra in 270 ms.'],
      ['Più scelte', 'multiselect/dimensioni', 'Cambia opzione. Il fondo parte dalla scelta visibile più vicina e il segno cambia senza muovere il testo.'],
      ['Filtri', 'filtri/base', 'Aggiungi un filtro. Il testo sale di 4 px in 210 ms e compare in 145 ms.'],
      ['Foglio', 'foglio/dettaglio', 'Apri il dettaglio. Il pannello scorre dal bordo e rientra lungo lo stesso percorso.'],
    ],
  },
  {
    title: 'Messaggi e risposte',
    gestures: [
      ['Suggerimento', 'tooltip/comando', 'Raggiungi il cuore con Tab o con il puntatore. Il suggerimento parte dal comando.'],
      ['Avviso', 'toast/base', 'Salva la scelta. Il messaggio entra dal margine in 270 ms e sfuma in 180 ms.'],
      ['Banner', 'banner/chiusura', 'Nascondi il banner e mostralo di nuovo. Il messaggio sfuma prima di liberare lo spazio.'],
      ['Errore', 'error/base', 'Il simbolo passa dal 91% alla sua misura in 210 ms. Il testo rimane fermo.'],
      ['Giudizio', 'feedback/in-linea', 'Scegli un giudizio. L’indicatore reagisce alla pressione e torna alla sua misura al rilascio.'],
      ['Quantità', 'number-input/contatore', 'Usa il più e il meno. La cifra segue la direzione del passo senza spostare l’etichetta.'],
    ],
  },
  {
    title: 'Attesa e avanzamento',
    gestures: [
      ['Shaker', 'shaker/pulsante', 'Avvia l’aggiornamento. Lo shaker accompagna l’attesa e il pulsante conserva la sua larghezza.'],
      ['Pulsazione', 'status-dot/passaggi', 'Cambia stato. L’alone si allarga e svanisce in 1.120 ms. Il centro resta fermo.'],
      ['Segnaposto', 'skeleton/contenuto', 'Disattiva il caricamento. La trama sfumata lascia spazio al testo senza cambiare le dimensioni delle sagome.'],
      ['Calcolo', 'misura/attesa', 'Mostra il risultato e ripeti il calcolo. L’anello compie due giri e si ferma. Il messaggio rimane leggibile.'],
      ['Soglie', 'progress-bar/soglie', 'Avanza e torna indietro. La barra si sposta in 320 ms e cambia tinta al passaggio delle soglie.'],
    ],
  },
  {
    title: 'Orientamento e scorrimento',
    gestures: [
      ['Linea', 'navigation-link/menu-orizzontale', 'Passa tra le voci. La linea tenue compare in 180 ms e segue il percorso di 400 ms della selezione.'],
      ['Cursore', 'cursor/gesti', 'Muovi il mouse tra comandi diversi. Il simbolo cambia in 168 ms e abbrevia il ritorno se inverti il gesto.'],
      ['Fumo', 'cursor/scena', 'Con il mouse trascina sull’immagine. La traccia si dissolve in 850 ms. Su touch puoi cambiare scena.'],
      ['Barra', 'brace/scorrimento', 'Scorri l’elenco. Passa sulla barra per allargare la presa in 210 ms.'],
      ['Galleria', 'scroller/orizzontale-pulsanti', 'Usa le frecce per scorrere tra le immagini. Prova a invertire la direzione durante il passo.'],
    ],
  },
]

export const gestureCount = families.reduce((total, family) => total + family.gestures.length, 0)
