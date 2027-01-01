# Loruni Studio su Cloudflare Pages

## Standard obbligatorio per le schede dei componenti

29 dicembre 2026 · Su richiesta del titolare togli i risultati dimostrativi accanto ai comandi in tutte le schede, salvo i filtri. In Modal ritrova la scelta riaprendo il dialogo. Nei moduli usa la spunta di Button dopo la verifica e toglila alla modifica o al ripristino. Conserva gli annunci per i lettori di schermo come in Button. Mantieni visibili etichette, errori, valori necessari ai controlli e contenuti che sono oggetto della demo. Verifica le schede coinvolte con `node scripts/check-demo-results.mjs <percorso-playwright>`.

Dal 29 dicembre 2026 ogni nuova scheda usa [ComponentDocumentation](../studio/ComponentDocumentation.tsx). [Button](../studio/ButtonPage.tsx) è la prima applicazione di riferimento. Dal 30 dicembre 2026 tutte le 50 schede usano il template e il catalogo richiede una guida per ogni voce.

Mantieni lo stesso percorso di lettura tra componenti simili. Parti dalle dimensioni, poi mostra le varianti e i limiti specifici. Quando disponibili, presenta nell’ordine i controlli disabilitati, il caricamento, la validazione e la sola lettura. Per i componenti senza taglie parti dal gesto principale o dalle modalità d’uso. Evita sezioni vuote e stati che il componente non supporta. Concludi sempre con Buone pratiche e le direzioni di catalogo.

30 dicembre 2026 · #296. Nelle altre 34 schede applica lo stesso ordine anche in Cerca. In Button mostra Larghezza completa prima degli stati. In Progress Bar le dimensioni sono Larghezze e Spessori. In Misura confronta prima le misure dell’anello e raggruppa le varianti dello spicchio prima dell’attesa. Mantieni i gesti che spiegano un blocco parziale. In Switch restano disponibili le opzioni ai lati di quella bloccata. In Modal lascia sempre attivo Annulla mentre la scelta abilita Aggiungi.

Dopo la build esegui `node scripts/check-catalog-guides.mjs <percorso-playwright>`. La prova verifica struttura, ordine di lettura, ancore e corrispondenza tra ogni scheda e la ricerca. Per le 15 schede migrate in #293 verifica anche focus, pannelli, copia consentita e negata, larghezza e compilazione degli esempi in `src/`. Con `node scripts/check-studio-search.mjs <percorso-playwright>` controlla le 394 destinazioni e, per le 15 schede migrate e Icon Circle, anche ordine, titolo e percorso dei 67 esempi e delle 16 sezioni Buone pratiche. Per Cursor includi «Riproduci e metti in pausa» tra «Gesti del cursore» e «Buone pratiche». La prova rifiuta sia la voce mancante sia una destinazione duplicata al suo posto.

1. Registra la scheda una volta in `componentGroups` di [Studio](../studio/Studio.tsx). Il catalogo fornisce nome, percorso e ordine. Scrivi una frase che spieghi quando usare il componente. Usa «Componenti» nella barra per tornare all’indice. Evita frecce di ritorno duplicate e rimandi ai Fondamenti nel corpo della scheda.
2. Dopo il divisore, prepara almeno un esempio con identificatore stabile, titolo, eventuale frase di aiuto, demo interattiva e modulo TSX copiabile. Usa il componente ufficiale con i suoi token e gli stessi parametri nella demo e nel codice. Lascia i contatori di collaudo nello Studio.
3. Il template separa i blocchi con la stessa linea sottile e lo stesso spazio su entrambi i lati. [ComponentExample](../studio/ComponentExample.tsx) inserisce automaticamente «Mostra codice» in ogni esempio. Usa un [Collapse](../src/components/Collapse.tsx) Small a sezione singola, senza divisori, chiuso all’ingresso e indipendente dagli altri esempi. Il titolo dell’esempio descrive il pulsante. Invio e Spazio aprono e chiudono il pannello. [Code](../studio/Code.tsx) gestisce la copia e le istruzioni in caso di rifiuto.
4. Usa titoli in italiano. Conserva il nome ufficiale del componente e le proprietà API. Concludi con **Buone pratiche**. Riassumi scelta semantica, uso, vincoli tecnici e accessibilità. Evita di ripetere le demo.
5. Dopo l’ultimo divisore il template mostra le direzioni disponibili nell’ordine del catalogo, anche tra gruppi. Nessun ritorno circolare.
6. In Disabilitato applica la [regola globale](../DESIGN.md#disabled). Mostra soltanto il controllo o le opzioni bloccate. Se esiste già una demo disponibile usala come riferimento. Lascia alle prove isolate i duplicati, i confronti affiancati e i comandi per riattivare la demo. Verifica sui due temi il colore esatto del testo bloccato, la distinzione dal testo attivo, la selezione conservata e l’assenza di risposta al gesto. Controlla GrayText con colori forzati.
7. Verifica la [gerarchia dei colori](../DESIGN.md#gerarchia-dei-colori-per-i-nuovi-componenti) sulla scheda completa e con il componente ripetuto insieme agli altri. Gli accenti Vermilion di tutti gli esempi concorrono allo stesso limite indicativo del 10% della pagina.

La CI Quality esegue il [controllo Disabled](../scripts/check-disabled-catalog.mjs) tramite `pnpm controls:dom` a ogni push e pull request. Per ripeterlo da solo usa `pnpm studio:build` e poi `pnpm controls:disabled` con Chrome. La verifica apre ogni voce dell’indice e la confronta con le registrazioni di Studio. Le nuove schede entrano automaticamente. Usa `disabled` come identificatore della demo dedicata oppure indica lo stato nel titolo, come in «Opzione disabilitata».

Chrome verifica gli stati iniziali e quelli [raggiunti dopo un’interazione](../scripts/disabled-interactions.mjs) su entrambi i temi a 1440, 390 e 320 px, con colori standard e forzati. Il controllo cerca in ogni scheda i comandi che aprono menu, dialoghi e pannelli. Esamina anche le viste successive di calendario e orologio. Le opzioni mantengono le tinte locali e le soglie specifiche di 3,5 a 1 sul fondo e 4 a 1 rispetto alla voce disponibile.

Per una sequenza propria del componente aggiungi il gesto e lo stato atteso in `inspectInteractions`. Verifica anche il ritorno allo stato disponibile e fai fallire la prova se il percorso sparisce. Esempi già coperti sono i limiti di scorrimento e dei contatori, i campi obbligatori, i comandi del Banner, il limite dei file e l’attesa di una conferma. Per Feedback la [prova isolata](../scripts/embedded-reference.tsx) mantiene l’invio in corso e simula un errore senza trasmettere il commento. Mantieni anche le prove specifiche per puntatore, tocco, tastiera e cambi di stato.

Esporta un oggetto `ComponentGuide` e assegnalo a `guide` nel catalogo. Compila `description`, `examples` (con `id`, `title`, eventuale `description`, `demo` e `code`) e `practices` (coppie `label` e `text`). Aggiungi `comparison` per confrontare controlli simili. Button e [Link](../studio/LinkPage.tsx) usano solo le regole sintetiche. La ricerca trova Buone pratiche con l’ancora `guida`, riservata al template.

**Regola obbligatoria per ogni demo, 29 dicembre 2026.** Usa testi e destinazioni di esempio anche nel codice copiabile. La persona deve poter ripetere l’interazione senza perdere il punto della pagina. Il template intercetta le attivazioni dei link nel corpo della scheda, anche con Invio, tocco, modificatori e pulsante centrale. Evita richieste, nuove schede, cambi di indirizzo e scritture nella cronologia. Lascia attivi pressione, focus, animazioni, selezione, validazione e risposte locali. I menu aggiornano solo la propria voce corrente. Link mostra il colore ufficiale di visita fino all’uscita dalla scheda. Non aggiungere gestori alle primitive né includere la simulazione dello Studio nel codice da copiare.

Mantieni reali la barra, la ricerca, l’indice e le direzioni di catalogo dopo l’articolo. Dopo la build esegui `node scripts/check-demo-actions.mjs <percorso-playwright>` su tutto il catalogo. Verifica le destinazioni native in documenti isolati.

La scheda fornisce solo dati e demo. Non ricreare titoli di pagina, spaziature, divisori, accordion, ricerca o navigazione. Limita il CSS locale alla disposizione dei campioni. Conserva gli identificatori pubblicati, il focus, gli effetti e il movimento ridotto.

Seleziona il codice e chiudi il pannello con Spazio. Il velo di Nebbia deve sparire senza modificare la selezione nativa. Solo lo Studio indica a Nebbia i pannelli «Mostra codice» di cui osservare l’attributo `inert` durante una selezione. Verifica con `node scripts/check-code-selection.mjs <percorso-playwright>`.

Verifica dopo la build con `node scripts/check-component-documentation.mjs <percorso-playwright>` per Button e `node scripts/check-component-pages.mjs <percorso-playwright>` per il catalogo. Per ogni migrazione verifica anche le demo, le ancore, l’apertura con Invio e Spazio, la copia esatta e negata, la compilazione degli esempi e i due temi a 1440, 390 e 320 px.

## Modello dei Fondamenti

1 gennaio 2027 · [Colori](../studio/ColorsGuide.tsx), [Tipografia](../studio/TypographyGuide.tsx), [Gradienti](../studio/GradientsGuide.tsx), [Spaziature](../studio/SpacingGuide.tsx), [Raggi e bordi](../studio/RadiiGuide.tsx), [Materiali](../studio/MaterialsGuide.tsx) e [Dimensioni](../studio/DimensionsGuide.tsx) usano lo stesso modello. [GuideLayout](../studio/GuideLayout.tsx) condivide con Button titolo, introduzione, separatori, spaziatura e Buone pratiche.

1 gennaio 2027 · #350. In fondo a ogni guida usa [PageDirections](../studio/navigation-link/PageDirections.tsx) dei Componenti. Precedente e Successivo seguono l’ordine dell’indice dei Fondamenti, con NavigationLink Ghost e le stesse frecce. Colori offre solo Successivo e Marchio solo Precedente. Verifica le nove guide con `node scripts/check-foundation-directions.mjs <percorso-playwright>` e il passaggio da Materiali a Dimensioni con `scripts/check-materials.mjs`.

1. Registra la guida in `topics` di [Studio](../studio/Studio.tsx) con `id`, `title` e `guide`. [FoundationDocumentation](../studio/FoundationDocumentation.tsx) riceve una descrizione breve, una o più sezioni e le buone pratiche. Il nome e l’ordine provengono dal catalogo.
2. Apri con un esempio che mostri il principio in uso. Per Colori il tramonto usa i cinque ruoli del marchio. Per Tipografia la voce di una carta mostra insieme etichetta, titolo, enfasi e testo. Adatta il campione alla domanda della guida e conserva la cornice comune.
3. Passa dall’esempio ai riferimenti. Ogni sezione ha un identificatore stabile, un titolo, un’eventuale frase d’uso e un campione. Lascia visibili i valori che servono al confronto. Se esistono dichiarazioni pertinenti, passa `css` per ottenere «Variabili CSS» con copia. Leggi valori e riferimenti dal [foglio condiviso](../studio/token-values.ts). Il tema cambia la pagina e conserva le tinte rappresentate.
4. Chiudi con indicazioni brevi per scegliere, combinare e verificare. Evita di ripetere l’elenco dei valori.

1 gennaio 2027 · #361. In [Dimensioni](../studio/DimensionsGuide.tsx) il collegamento Taglie apre la sezione Dimensioni di NavigationLink. L’icona L misura 24 px e l’area attiva di NavigationLink Large segue Touch da 48 px con testo standard. Il livello Large della scala misura 56 px. Usa `Scale` per le quattro altezze e le quattro icone. Dopo la build esegui `node scripts/check-foundation-dimensions.mjs <percorso-playwright>` per verificare nei due temi le misure al 100% e al 200%, il collegamento, il ritorno, i tre pannelli Variabili CSS, la copia consentita e negata e il passaggio a Movimento. Mantieni le prove di geometria e navigazione.

1 gennaio 2027 · #358. In [Materiali](../studio/MaterialsGuide.tsx) apri il Tooltip di Ingredienti sulla scheda Media. Le due scale usano le otto classi di [Materiali](../src/styles/materials.css). I pannelli Variabili CSS riportano il bordo, i raggi e le ombre Low e High del foglio condiviso. Sul tema chiaro Low corrisponde a Media e High a Menu. Sullo scuro le stesse classi adattano il contrasto. Dopo la build esegui `node scripts/check-foundation-materials.mjs <percorso-playwright>` per verificare nei due temi il suggerimento, le otto superfici al 100% e al 200%, la copia consentita e negata e il passaggio a Dimensioni. Mantieni anche la prova `scripts/check-materials.mjs` da Panoramica e dal percorso storico.

1 gennaio 2027 · #355. In [Raggi e bordi](../studio/RadiiGuide.tsx) il profilo 2XL racchiude XL a distanza Spacing 8 su tutti i lati. Usa la stessa scala di Spaziature per gli otto raggi e i due spessori. Sui campioni alti 64 px si distinguono 2XL e Full. Le Buone pratiche conservano la [geometria dei controlli](../DESIGN.md#geometria). Dopo la build esegui `node scripts/check-foundation-radii.mjs <percorso-playwright>`. Verifica nei due temi le misure al 100% e al 200%, i tre pannelli Variabili CSS, la copia consentita e negata e il passaggio a Materiali.

1 gennaio 2027 · #353. In [Spaziature](../studio/SpacingGuide.tsx) la carta riprende il campione di Tipografia. A 16 px di base, 8 px separano il nome dagli ingredienti e 32 px separano le voci. Usa `Scale` per confrontare tutte le 14 distanze, compreso lo zero. I pannelli mostrano prima le due variabili dell’esempio e poi la scala completa. Dopo la build esegui `node scripts/check-foundation-spacing.mjs <percorso-playwright>`. Verifica nei due temi le distanze effettive al 100% e al 200%, i pannelli indipendenti, la copia consentita e negata e il passaggio a Raggi e bordi.

1 gennaio 2027 · #342. Applica la [regola di riuso](../DESIGN.md#stili-condivisi). Per «Variabili CSS» usa lo stesso `Collapse` Small a sezione singola di «Mostra codice» in [ComponentExample](../studio/ComponentExample.tsx), nella stessa cornice. Cambiano solo etichetta, linguaggio e contenuto. Lascia al componente [movimento e microinterazioni](MOTION.md#collapse), senza stili locali per il comando o la freccia.

In `#fondamenti/colori` confronta il marchio, i ruoli dell’interfaccia, le quattro coppie di testo e fondo e le scale Neutral, Earth e Vermilion. Dopo la build esegui `node scripts/check-foundation-colors.mjs <percorso-playwright>` e `node scripts/check-code-css.mjs <percorso-playwright>`. Controlla nei due temi le 58 variabili, i sei pannelli indipendenti, copia consentita e negata, tastiera, tocco e navigazione verso Tipografia. A 320 px con testo al 200% verifica anche che le fasce restino allineate e i codici esadecimali su una riga.

1 gennaio 2027 · #348. In `#fondamenti/tipografia` confronta la stessa frase nei nove stili di Instrument Serif e nei tredici di Arimo. Applica le classi `.type-*` del foglio condiviso anche nell’esempio iniziale. Mostra la classe, il corpo, l’interlinea su base 16 px e il peso. I pannelli conservano gli alias `--font-*` e i riferimenti `--typography-*` di `design-system.css`. Dopo la build esegui `node scripts/check-foundation-typography.mjs <percorso-playwright>` e la prova di Colori. Verifica sui due temi i caratteri caricati, le misure effettive anche al 200%, la copia e il passaggio a Gradienti.

1 gennaio 2027 · #350. In `#fondamenti/gradienti` applica le tre variabili originali come sfondo. Sul lato scuro di Lineare 1 usa il pittogramma chiaro a contorno di Brand. Leggi dal foglio angoli, posizioni e colori. Arrotonda gli angoli soltanto nella legenda e mantieni il centro CSS di Radiale 1. Dopo la build esegui `node scripts/check-foundation-gradients.mjs <percorso-playwright>` e la prova `check-code-css`. Nei due temi verifica le 14 posizioni, le tre composizioni copiate, la copia negata, i pannelli indipendenti e il testo al 200%.

## Testata e ingrandimento del testo

30 dicembre 2026 · Su desktop la Topbar centra Panoramica, Fondamenti e Componenti tra il gruppo Loruni e Studio a sinistra e i comandi del tema e di ricerca a destra. Fino a 40 rem le sezioni occupano la seconda riga. Verifica le quattro icone da 16 px a riposo e l’area touch di Cerca con `node scripts/check-topbar.mjs <percorso-playwright>` nei due temi.

29 dicembre 2026 · La testata usa la larghezza disponibile in rapporto al carattere radice. Quando manca spazio, la navigazione passa sotto i comandi e, alle misure più strette, dispone le tre voci in verticale. La linea segue la sezione corrente anche al cambio di direzione. La ricerca deve portare il focus al titolo senza coprirlo.

Dopo la build esegui `node scripts/check-studio-header.mjs <percorso-playwright>`. Su Button e Choicebox verifica l’ingrandimento del solo testo dal 100% al 200% e il ritorno, entrambi i temi, l’apertura del menu, la ricerca, la navigazione e il selettore del tema. Aggiungi l’URL dello Studio con la barra finale per la verifica pubblica. Usa anche `check-section-nav.mjs` per il ridimensionamento durante il movimento e `check-studio-reload.mjs` per scorrimento e ricarica.

## Cerca

30 dicembre 2026 · I gruppi dei risultati usano titoli e spaziature. In [search-icons.ts](../studio/search-icons.ts) associa le icone ai percorsi delle pagine e alle funzioni delle sezioni. L’icona è decorativa e segue il colore del nome. Solo le voci con destinazione ricevono il focus, si aprono con Invio o chiudono il pannello al clic. Dopo la build esegui `node scripts/check-search-rows.mjs <percorso-playwright>` per verificare gruppi, icone, contrasto e una riga di prova disabilitata nei due temi.

29 dicembre 2026 · Usa Brace nelle ricerche, nel menu Studio e nel codice. Se manca altezza, campo e risultati di Cerca scorrono insieme. All’apertura conserva lo spazio della barra già presente nella pagina. Il menu Studio, la barra di scorrimento, i risultati e il codice seguono il tema corrente.

30 dicembre 2026 · #297. Apri i menu nei due temi e confronta le superfici visibili, comprese le voci selezionate e disabilitate, la ricerca nei Filtri, il selettore multiplo e le liste annidate. Il pannello segue il tema del controllo che lo apre. Mantieni il comportamento anche con il tema di sistema, i colori forzati e il movimento ridotto.

«Sito web» con ↗ apre https://loruni.it/ in una nuova scheda e lascia aperto lo Studio. «Studio» torna a Panoramica nella stessa scheda. Usa → per i collegamenti interni di Fondamenti e per la card Aurora. Le demo nel corpo della guida restano isolate. Verifica con `scripts/check-studio-header.mjs`, `scripts/check-studio-theme.mjs` e `scripts/check-studio-brace.mjs`.

Dopo la build esegui `node scripts/check-studio-brace.mjs <percorso-playwright>` con Chrome. Aggiungi l’URL dello Studio per ripetere la verifica online. La prova visita Panoramica, gli indici e ogni pagina elencata, apre i riquadri del codice e verifica le barre visibili a 1440, 390 e 320 px in entrambi i temi. Prova anche le ricerche e il menu con altezza ridotta e la ricerca con testo al 200%.

Con puntatore, a 390 × 150 trascina a fondo la barra del menu Studio, di Cerca e di Cerca un cocktail in Action Button. Ripeti per Cerca a 390 × 420. A 390 × 844 trascina a destra il codice del primo esempio di Button. La presa si allarga da 3 a 6 px mantenendo fermi i contenuti. Dopo il rilascio attendi `scrollend` e verifica che resti al massimo 1 px da percorrere. In colori forzati lascia la barra al sistema.

30 dicembre 2026 · A ogni larghezza verifica che l’Action Button Ghost mostri solo la lente, senza fondo a riposo, etichetta visibile o tasti accanto. Dopo la build esegui `node scripts/check-action-integrations.mjs <percorso-playwright>` per provare apertura, cancellazione e ritorno del focus, i due comandi di Split Button in Solo icona e i pulsanti dei campi modificabili di data e ora. Controlla entrambe le superfici.

29 dicembre 2026 · Se il campo contiene testo, la X di Action Button sostituisce il comando nativo. «Cancella ricerca» svuota il campo, gli restituisce il focus e mostra di nuovo tutti i risultati dall’inizio. Il pannello resta aperto. Verifica anche il caso senza risultati, Tab e Invio con `node scripts/check-action-search.mjs <percorso-playwright>`.

Apri Cerca dalla barra o con Ctrl + K (⌘ K su Mac). Digita parte del titolo e usa le frecce e Invio per aprire un risultato. Esc riporta il focus al comando. Prova anche le nove destinazioni di Button, le sei di Link e una ricerca senza risultati con `node scripts/check-studio-search.mjs <percorso-playwright>` e `node scripts/check-button-docs.mjs <percorso-playwright>`.

## Tema globale

29 dicembre 2026 · Segui il sistema finché la persona non sceglie un tema. Solo a quel gesto salva `light` o `dark` in `localStorage` con chiave `loruni.studio.theme` per ricordare la preferenza richiesta. Il valore resta nel profilo del browser sul dominio Studio, senza invii, copie sul server o cronologia. Chiaro e Scuro sovrascrivono il valore. Sistema elimina solo questa chiave e riprende a seguire il dispositivo. Anche la cancellazione dei dati del sito ripristina Sistema. Se lo spazio locale è bloccato, la scelta vale nella pagina aperta.

Verifica preferenza, fluidità e visibilità della testata al ricaricamento con `node scripts/check-theme-preference.mjs <percorso-playwright>`, `node scripts/check-theme-motion.mjs <percorso-playwright>` e `node scripts/check-studio-reload.mjs <percorso-playwright>`.

30 dicembre 2026 · #297. Per ogni campo interamente disabilitato di Select, Textarea, Combobox, MultiSelect, Date Picker e Time Picker confronta il controllo chiuso direttamente con Input e Number Input nei due temi. Controlla valori, segnaposto, icone, frecce, contatori, etichette e riempimenti, anche in colori forzati. Per le singole opzioni non disponibili verifica invece il menu aperto, la leggibilità e la possibilità di scegliere le alternative. Dal 31 dicembre (#328) in Bicchieri verifica la × attenuata di Coppa al minimo di una scelta. In Cocktail verifica il + attenuato e l’icona del bicchiere su Negroni. I segni mantengono posizione e tinta del testo bloccato sul fondo del menu. Al limite di due cocktail controlla che si possano rimuovere le scelte e che il + delle altre voci disponibili si riattivi appena scendi sotto il limite. Con colori forzati verifica GrayText e il contorno Highlight sul fondo della lista. Vedi [Disabled](../DESIGN.md#disabled).

29 dicembre 2026 · Per tutte le prove sui due fondi scegli Chiaro o Scuro nel gruppo Tema accanto al menu Studio. Con Tab raggiungi la scelta attuale e con le frecce torna a Sistema. Verifica gli stessi esempi in sequenza, incluse le demo disabilitate. Esegui `node scripts/check-disabled-colors.mjs <percorso-playwright>` per i confronti isolati e `node scripts/check-disabled-pointer.mjs <percorso-playwright>` per puntatore e pressione. Dopo la build esegui `node scripts/check-studio-theme.mjs <percorso-playwright>` per tema, navigazione, interruzioni e stato dei campi.

Il 26 dicembre 2026 il Founder ha autorizzato lo Studio pubblico su [loruni-design-studio.pages.dev](https://loruni-design-studio.pages.dev). Questa configurazione sostituisce la proposta iniziale di Workers Static Assets. Al controllo del 26 dicembre 2026 anche `studio.loruni.it` è collegato a questo progetto e risponde senza autenticazione.

| Progetto Pages | Ramo automatico | Directory pubblicata | Destinazione |
| --- | --- | --- | --- |
| loruni-design-studio | loruni-dev | dist-studio | loruni-design-studio.pages.dev, studio.loruni.it |
| loruniweb | main | dist | loruni.it, www.loruni.it |

Entrambi usano la radice della repository privata `Francescosommellaa/LoruniWeb`. Node 24, pnpm 11.24.0, installazione con `pnpm install --frozen-lockfile`. Anteprime automatiche disabilitate. Nessun deploy da GitHub Actions.

## Comandi

- `pnpm studio` compila e serve la preview su `http://127.0.0.1:4174/`. Riavviare dopo le modifiche.
- `pnpm studio:build` controlla token e marchi e compila solo lo Studio.
- `pnpm studio:check` confronta lo Studio appena costruito con un `dist/` già generato. Per la verifica completa su checkout pulito usare `pnpm studio:deploy`.
- `pnpm studio:deploy` esegue `pnpm check` con i controlli condivisi e una build del sito richiesta dal test di isolamento. Poi `pnpm studio:compile` controlla TypeScript e costruisce lo Studio una volta. `pnpm studio:verify` esegue il lint e verifica entrambi gli output. Il comando locale non invia file.

Pages completa la cronologia Git se necessario, esegue `node scripts/contract-check.mjs web --delivery`, quindi `pnpm studio:deploy` e `test -f dist-studio/index.html`. Un errore blocca la distribuzione. Solo Pages carica la directory Studio. Dopo il push confrontare SHA del ramo, deploy canonico e asset serviti senza credenziali. In caso di errore correggere su `loruni-dev`. Per un ripristino remoto usare solo una versione già verificata per uso pubblico e autorizzata.

29 dicembre 2026 · Durante una pubblicazione, il documento e le sue risorse possono essere serviti da versioni diverse. Se manca un file, [Pages può restituire la pagina HTML](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering) anche con stato 200. Lo Studio usa quindi due percorsi stabili, `/assets/index-studio.css` e `/assets/index-studio.js`, con `Cache-Control: private, no-store` come il documento. I media mantengono i nomi con hash. Verifica tipo e contenuto dei due file serviti rispetto alla build del commit pubblicato. Il nome da solo non identifica la versione.

Esegui `node scripts/check-studio-entry.mjs <percorso-playwright>` dopo la build. La prova genera in memoria una seconda versione con CSS e JavaScript diversi e porta una richiesta alla volta sull’altra versione. Verifica Panoramica, Fondamenti, indice Componenti, Button e Video, compresi visibilità del contenuto e ingombro della pagina.

## Navigazione tra componenti

Il 29 dicembre 2026 il titolare ha approvato Tooltip tra Banner e Collapse e Action Button al posto di BackToTop. L’indice raccoglie 50 schede in tre gruppi. Azioni e navigazione raccoglie Button, Link, NavigationLink, Breadcrumbs, Action Button, Split Button e Switch. Campi di input inizia con Input, Label e Number Input, include Destructive Confirmation Input dopo Textarea, Filtri dopo MultiSelect e Choicebox dopo Radio Button e termina con File Upload, Feedback e Fieldset. Elementi visivi ed effetti raccoglie Toast, Error, Banner, Tooltip, Collapse, Mostra altro, Misura, Progress Bar, Griglia, Scroller, Separatore, Modal, Foglio, Destructive Action Modal, Skeleton, Empty State, Shaker, Badge, Icon Circle, Status Dot, Avatar, Video, Brace e Cursor & Smoke Effect. Per consultare Raggi e bordi, Materiali e Dimensioni apri Fondamenti dal menu principale.

In `#componenti/action-button` prova dimensioni, varianti, copia, menu, Dots Menu, Chiudi e rimuovi, Mostra password, Aumenta e diminuisci, Cerca, Calendario, Orologio, Comando personalizzato, Chevron, scorrimento, BackToTop, disabilitato e attesa. Esegui `node scripts/check-action-button.mjs <percorso-playwright>` e `node scripts/check-action-chevron.mjs <percorso-playwright>` dopo la build. Con `node scripts/check-action-cross.mjs <percorso-playwright>` verifica il gesto dei tre punti anche in Breadcrumbs, la rimozione e il ripristino di Luna e il ritorno del focus. Con `node scripts/check-action-eye.mjs <percorso-playwright>` controlla la password fittizia di sola lettura e l’occhio incorporato in Input. Con `node scripts/check-action-step.mjs <percorso-playwright>` controlla la coppia di passi in Action Button, Number Input e Livelli visibili di Breadcrumbs. Controlla anche l’inversione delle icone a metà corsa, il singolo esempio di Chevron con gli ingredienti di Luna e le dodici combinazioni nella sola prova locale, la copia negata e le azioni integrate nei campi, nel calendario, in Breadcrumbs e in Cursor.

Con `node scripts/check-action-dialogs.mjs <percorso-playwright>` prova i quattro esempi autonomi su entrambi i temi. Filtra la carta, azzera la ricerca, scegli una data e un orario, annulla una selezione incompleta con Esc e duplica la ricetta di Luna. Verifica il ritorno del focus e il valore accanto al comando.

Da Panoramica apri Materiali e confronta i quattro livelli di Superficie con i quattro di Fluttuante. Base ha solo il bordo. Schermo intero proietta l’ombra più ampia. Dopo la build esegui `node scripts/check-materials.mjs <percorso-playwright>` a 1440, 390 e 320 px. Anche il vecchio collegamento `#fondamenti/ombre` deve mostrare Materiali.

In fondo a ogni scheda segui l’ordine dell’indice Componenti anche al cambio di gruppo. I NavigationLink portano alla scheda precedente a sinistra e alla successiva a destra, senza indicare le visite. Da Link puoi tornare a Button o proseguire verso NavigationLink. Agli estremi mostra solo la direzione disponibile. Per tornare all’indice usa Componenti nella barra.

Separa le voci con spaziature e titoli, senza divisori. Conserva i bordi dei controlli e delle anteprime. Per le righe di navigazione usa il minimo Touch con Radius L. Distingui passaggio, pressione e focus da tastiera senza spostare testo e icone a riposo. Mantieni riconoscibile la pagina corrente.

Il fondo della scheda è riservato ai componenti. Precedente e Successivo usano NavigationLink Ghost con la freccia rivolta verso la destinazione. La direzione rimane visibile sopra il nome della destinazione e si può cliccare anche sull’etichetta. Per le misure generali apri Fondamenti e scegli Dimensioni.

Dopo la build esegui `node scripts/check-component-ghost.mjs <percorso-playwright>` per confrontare le due direzioni con il Ghost di riferimento in NavigationLink. Verifica l’onda, lo spostamento delle frecce e il ritorno allo stato iniziale.

Dopo la build esegui `node scripts/check-component-pages.mjs <percorso-playwright>` e `node scripts/check-button-links.mjs <percorso-playwright>` per verificare entrambi i percorsi a 1440, 390 e 320 px. Per verificare lo Studio pubblicato aggiungi il suo URL con la barra finale.

## Split Button

29 dicembre 2026 · Apri `#componenti/split-button` dopo Action Button. Il template di Button mostra i quattro casi di [Geist](https://vercel.com/geist/split-button) con i controlli Loruni. Prova il comando principale, la prima voce identica, le alternative, i due allineamenti, la sola icona e il prefisso. Il risultato resta locale. La demo Copia pagina lascia intatti gli appunti. Il 30 dicembre 2026 si aggiunge Disabilitato. Come in Button mostra soltanto le due varianti bloccate, Primary e Secondary a misura media. Verifica sia il comando sia la freccia. Nessuno dei due riceve il focus, reagisce alla pressione o apre il menu. Cerca comprende le cinque sezioni e Buone pratiche.

Dopo la build esegui `node scripts/check-split-button.mjs <percorso-playwright>` a 1440, 390 e 320 px sui due temi. Controlla la geometria a ingresso concluso, il ritorno del focus con Esc e dopo la scelta, la chiusura esterna, il movimento ridotto e il codice copiabile. Ripeti `check-action-button.mjs` per Dots Menu.

## Toast

31 dicembre 2026 · Apri `#componenti/toast` tra Fieldset ed Error. La [scheda](../studio/ToastPage.tsx) usa il template di Button per i dieci esempi ispirati a [Geist Toast](https://vercel.com/geist/toast). Le demo e il codice copiabile provengono dagli stessi moduli TSX. Prova il messaggio semplice, il testo su più righe, JSX, Link, le carte sovrapposte, un’azione, Annulla, conferma, avviso ed errore.

Dopo la build esegui `node scripts/check-toast.mjs <percorso-playwright>`. Controlla che il messaggio lasci il focus sul pulsante iniziale, che Annulla ripristini Luna e che il riferimento alla carta resti nella demo. Apri più notifiche, anche identiche. Verifica la permanenza oltre i vecchi tempi di lettura, l’ordine delle carte, la chiusura singola con X ed Esc, entrambi i temi e il movimento ridotto.

## Error

29 dicembre 2026 · [Error](../studio/ErrorPage.tsx) segue Toast. In `#componenti/error` confronta le tre taglie, prova a ricaricare la carta, confronta le etichette e apri il riferimento della richiesta. Il collegamento di esempio resta nello Studio. Il template di Button raccoglie sette esempi ispirati a [Geist Error](https://vercel.com/geist/error) e [Error Card](https://vercel.com/geist/error-card), seguiti da Buone pratiche. Cerca raggiunge le nove destinazioni.

Tra Dimensioni e Riferimento della richiesta, confronta Card e Card con azione. Nella seconda premi Riprova per caricare la ricetta di Luna e Mostra errore per tornare alla scheda iniziale. Dopo la build esegui `node scripts/check-error.mjs <percorso-playwright>` e `node scripts/check-error-card.mjs <percorso-playwright>` nei due temi a 1440, 390 e 320 px.

## Tooltip

29 dicembre 2026 · In `#componenti/tooltip` la [scheda](../studio/TooltipPage.tsx) usa il template di Button per sette esempi ispirati a [Geist](https://vercel.com/geist/tooltip). Prova la posizione automatica, l’apertura immediata, i bordi dello schermo, il testo formattato, gli stati, il pulsante con icona e la presentazione del testo con o senza punta. Cerca comprende anche Buone pratiche.

Dopo la build esegui `node scripts/check-tooltip.mjs <percorso-playwright>` e `node scripts/check-tooltip-space.mjs <percorso-playwright>` sui due temi a 1440, 768, 390 e 320 px. Passa dal controllo al testo, premi Esc e verifica il focus. Su touch il primo tocco attiva anche il comando. Tocca di nuovo o all’esterno per chiudere. La seconda prova verifica anche il ripiego sopra un gruppo di pulsanti.

Lo Studio attiva [ControlHint](../src/components/ControlHint.tsx) nei componenti condivisi. Il suggerimento usa il nome del comando o il testo del precedente `title`. La lente mostra «Cerca» anche su desktop. I comandi Disabled restano inattivi. La landing conserva i propri attributi nativi.

Esegui `node scripts/check-studio-tooltips.mjs <percorso-playwright>` alle stesse larghezze e nei due temi. Controlla il passaggio da Mostra password a Nascondi password, i quattro comandi Disabled di Action Button e il ritorno del focus alla chiusura di Cerca. Verifica anche i sei punti isolati in Status Dot, ciascuno con il nome del proprio stato e senza `title`.

## Collapse

Apri `#componenti/collapse` tra Tooltip e Mostra altro. [CollapsePage](../studio/CollapsePage.tsx) segue il template di Button. I sei esempi in `studio/collapse/` forniscono la demo e il modulo TSX a Code. La ricerca comprende la pagina, i sei esempi e Buone pratiche.

In Più sezioni aperte confronta le righe Medium con le sezioni singole in Dimensioni. Le linee delimitano solo il gruppo. «Mostra codice» mantiene la taglia Small nella cornice dell’esempio, senza linea aggiuntiva. Passa sul titolo da chiuso e da aperto per vedere l’anticipo della freccia nei due versi.

In Dimensioni varia il numero di bicchieri da entrambi gli esempi. Le dosi cambiano insieme e i due pulsanti mantengono la stessa misura. In Controllo esterno usa Apri tutto e Chiudi tutto per le tre sezioni. Cambia anche una sezione alla volta e verifica il conteggio e la persistenza delle spunte. In Contenuti e sezioni annidate la scheda principale è Medium e le quantità al suo interno sono Small.

In Disabilitato mostra solo sezioni bloccate, senza confronto affiancato. Per la prova del contrasto confronta i titoli con quelli della stessa taglia in Dimensioni. Controlla i due grigi di Link su titolo, icona e freccia. Passaggio, pressione e tocco non devono muovere né aprire una sezione bloccata.

Dopo `pnpm studio:deploy` esegui `node scripts/check-collapse.mjs <percorso-playwright>` sui due fondi a 1440, 390 e 320 px. Controlla modalità singola e multipla, dimensioni, disabilitazione, focus, inversioni e movimento ridotto. Modifica la guarnizione, apri la tabella e richiudi la scheda. Alla riapertura verifica il campo e la tabella. Prova la copia da tastiera e il messaggio in caso di rifiuto. Per il catalogo esegui anche `check-entry-states.mjs`, `check-system-consistency.mjs`, `check-studio-search.mjs` e `check-component-pages.mjs` con lo stesso percorso.

## Mostra altro

29 dicembre 2026 · La scheda `#componenti/mostra-altro` segue Collapse. Cerca aggiunge cinque destinazioni esatte, la scheda, Di base, Già aperto, Senza bordo e Buone pratiche. Prova Invio e Spazio, il ritorno al comando con Tab e il tocco in entrambi i temi. Confronta il codice copiato con quello visibile carattere per carattere, normalizzando solo CRLF di Windows in LF come approvato dal titolare. Esegui `node scripts/check-show-more.mjs <percorso-playwright>` a 1440, 390 e 320 px.

## Badge

29 dicembre 2026 · [Badge](../studio/BadgePage.tsx) segue Shaker in Elementi visivi ed effetti. In `#componenti/badge` confronta le taglie, le sei varianti nei due livelli di enfasi e le icone. Prova il percorso Carta e cambia la disponibilità di un cocktail. Le funzioni prendono spunto da [Geist Badge](https://vercel.com/geist/badge). La scheda usa il template di Button, i token Loruni e NavigationLink per il collegamento. Dopo la build esegui `node scripts/check-badge.mjs <percorso-playwright>` per verificare contrasto, interruzione, copia e compilazione nei due temi a 1440, 390 e 320 px.

## Icon Circle

30 dicembre 2026 · [Icon Circle](../studio/IconCirclePage.tsx) segue Badge. Confronta dimensioni, colori e fondo pieno. Cambia la disponibilità e prova i giudizi di Feedback. Il catalogo conta 50 schede e Cerca 389 destinazioni. Verifica le cinque demo, la copia, il contrasto, le interruzioni e i due temi a 1440, 390 e 320 px con `node scripts/check-icon-circle.mjs <percorso-playwright>`. Ripeti le prove di Feedback e della card Error.

Con `node scripts/check-icon-circle-usage.mjs <percorso-playwright>` controlla anche i tre Toast di esito, il ritorno alla ricetta in Error, il segnalibro in Empty State e i simboli di Deposito e Raccolta in File Upload. Verifica la sostituzione del segnaposto di Aurora solo dopo l’approvazione del campione.

## Status Dot

30 dicembre 2026 · [Status Dot](../studio/StatusDotPage.tsx) segue Icon Circle in Elementi visivi ed effetti. In `#componenti/status-dot` confronta i sei stati di [Geist](https://vercel.com/geist/status-dot) con e senza etichetta. Cambia stato simula localmente l’aggiornamento della carta. Dopo la build esegui `node scripts/check-status-dot.mjs <percorso-playwright>` per verificare temi, stati, interruzione degli impulsi, copia e compilazione degli esempi a 1440, 768, 390 e 320 px.

## Avatar

29 dicembre 2026 · [Avatar](../studio/AvatarPage.tsx) segue Status Dot in Elementi visivi ed effetti. Dal [riferimento Geist](https://vercel.com/geist/avatar) riprende la foto singola e le iniziali per chi firma una recensione. In `#componenti/avatar` nascondi e ripristina la foto locale. Cerca include Avatar, Foto, Iniziali, Recensione, Valutazione complessiva e Buone pratiche.

Il titolare ha richiesto due esempi di utilizzo. In `#componenti/avatar/recensione` il nome accompagna il ritratto, le stelle e il commento. In `#componenti/avatar/valutazione` quattro volti affiancano la media di 5 stelle su 375 valutazioni. Nomi, ritratti generati, recensione e dati sono fittizi e riservati allo Studio. Verifica le quattro demo del template di Button con `node scripts/check-avatar.mjs <percorso-playwright>` dopo la build, anche con immagine illeggibile, movimento ridotto e colori forzati.

## Video

29 dicembre 2026 · In `#componenti/video` dopo Avatar, [Video](../studio/VideoPage.tsx) riprende i tre casi di [Geist](https://vercel.com/geist/video) nel template di Button. Cerca include la scheda, Riproduzione in loop, Senza ripetizione, Senza controlli integrati e Buone pratiche. Il corto originale Vermilion dura 12 secondi (1600 × 900, 30 fps, H.264 senza audio). La copertina WebP proviene dallo stesso render con il logo completo chiaro. Vite distribuisce entrambi solo nello Studio.

Dopo la build esegui `node scripts/check-video.mjs <percorso-playwright>`. A 1440, 390 e 320 px sui due temi verifica la copertina prima del download, avvio e pausa, ricerca nel filmato, fine e ripetizione, interruzione al cambio di preferenza, file illeggibile e i tre moduli TSX. Prova anche entrata e uscita dallo schermo intero e inversione rapida dei comandi.

## Shaker

29 dicembre 2026 · In `#componenti/shaker` dopo Empty State, la [scheda](../studio/ShakerPage.tsx) usa il template di Button. Del [riferimento Geist](https://vercel.com/geist/spinner) adotta l’attesa legata a una singola azione. Le misure seguono i quattro token Icon. Il colore segue il testo sui due fondi, senza assegnare all’attesa un colore di esito. Prova Aggiorna carta e il cambio di movimento ridotto durante l’attesa. Cerca include la pagina, i quattro esempi e Buone pratiche. Dopo la build esegui `node scripts/check-shaker.mjs <percorso-playwright>` e `node scripts/check-button-shaker.mjs <percorso-playwright>`.

31 dicembre 2026 · In Sede e Distillato alterna le opzioni e il caricamento. In Distillati cambia pagina. Durante il caricamento esplicito verifica che il campo e la freccia siano disabilitati, il menu chiuso e lo stato accessibile. A caricamento finito confronta Tutte e Selezionate. In Distillato scrivi «g» e poi «ru» mentre la ricerca è in corso. In File Upload prova il controllo della firma, il trasferimento di Aurora e l’annullamento di Alba. Per ogni operazione controlla che sia visibile un solo Shaker e che in movimento ridotto resti fermo. Esegui `node scripts/check-shaker-fields.mjs <percorso-playwright>` dopo la build, separatamente dalla prova Split Button che usa la stessa porta.

## Empty State

29 dicembre 2026 · Apri `#componenti/empty-state` tra Skeleton e Shaker. Base spiega dove appariranno le serate. In Con azione aggiungi Luna ai preferiti e rimuovilo. Il link alla guida è dimostrativo. In Nessun risultato disattiva e riattiva il filtro Senza alcol per confrontare la carta di esempio con lo stato vuoto. Le prove sono locali e si azzerano uscendo dalla scheda.

Verifica ancore, esempi copiabili, focus, ritorno allo stato iniziale e movimento ridotto nei due temi a 1440, 390 e 320 px con `node scripts/check-empty-state.mjs <percorso-playwright>` dopo la build.

## Skeleton

29 dicembre 2026 · In `#componenti/skeleton` dopo Destructive Action Modal, prova «In caricamento» nelle quattro demo del template di Button. Le misure fisse riuniscono larghezza, altezza e contenuto in arrivo di [Geist Skeleton](https://vercel.com/geist/skeleton). Le capsule seguono il testo, i gradienti mostrano i tre profili e l’elenco resta statico. L’estensione di un pixel per il bordo dei pulsanti non serve sulle sagome prive di bordo. Cerca include la pagina, i quattro esempi e Buone pratiche. Dopo la build esegui `node scripts/check-skeleton.mjs <percorso-playwright>` a 1440, 768, 390 e 320 px nei due temi per ingombri, focus, movimento ridotto e codice copiabile.

## Destructive Action Modal

29 dicembre 2026 · Apri [Destructive Action Modal](../studio/DestructiveActionModalPage.tsx) in `#componenti/destructive-action-modal` dopo Foglio. Il template di Button raccoglie quattro esempi locali ispirati a [Geist](https://vercel.com/geist/destructive-action-modal). Prova Luna per l’azione irreversibile, Alba per quella reversibile, Classici per l’attesa e Tramonto per l’errore con nuovo tentativo. Ogni esempio usa lo stesso modulo per demo e codice. La ricerca include la scheda, gli esempi e Buone pratiche.

Dopo la build esegui `node scripts/check-destructive-action-modal.mjs <percorso-playwright>` a 1440, 390 e 320 px sui due temi. Controlla maiuscole e spazi, Invio, focus, annullamento, errore, interruzione del movimento e codice copiabile. La prova accetta anche l’URL dello Studio come ultimo argomento. Le demo non modificano dati e non contattano servizi.

## Modal

29 dicembre 2026 · Con `node scripts/check-modal-stability.mjs <percorso-playwright>` controlla la geometria dello sfondo con le barre visibili a 1440, 768 e 390 px. A 768 px trascina Brace in entrambi i temi e ritarda di due fotogrammi prima l’opacità, poi lo spostamento. L’uscita deve finire senza cancellazioni.

29 dicembre 2026 · Apri [Modal](../studio/ModalPage.tsx) in `#componenti/modal` tra Separatore e Foglio. Il template di Button mostra i dieci casi di [Geist Modal](https://vercel.com/geist/modal) con esempi locali e codice dagli stessi moduli TSX. La ricerca aggiunge dodici destinazioni, comprese scheda e Buone pratiche.

Dopo le due build esegui `node scripts/check-modal.mjs <percorso-playwright>` a 1440, 768, 390 e 320 px sui due temi. Cambia cocktail e torna alla prima scelta. Scorri le note con titolo e azioni fisse. Prova la singola azione, lo sblocco con Checkbox, il riquadro e il clic esterno. Verifica il focus su Annulla, campo e Combobox, la modifica della ricetta sul telefono, la notifica nel dialogo e il ritorno al comando. Controlla le interruzioni, il movimento ridotto, la copia riuscita e negata e la compilazione dei dieci esempi.

La prova simula anche una tastiera che riduce la parte visibile a 300 px, confronta l’altezza a metà uscita, il bordo dei campi scuri e la visibilità di Fine con un Toast, anche a 640 × 320 px. La tastiera di un dispositivo reale resta da verificare.

## Foglio

29 dicembre 2026 · Dopo la build esegui `node scripts/check-dialog-scroll.mjs <percorso-playwright>` per Foglio e Destructive Action Modal. Con le barre visibili confronta la geometria della pagina prima, durante e dopo l’apertura a 1440, 768, 767 e 390 px. A 640 × 260 trascina Brace in entrambi i temi e controlla che il testo resti fermo mentre la presa si allarga.

29 dicembre 2026 · Apri `#componenti/foglio` dopo Modal. Cerca include cinque destinazioni per Foglio, una per la pagina e quattro per dettaglio, filtri, nota e guida. In [Geist Sheet](https://vercel.com/geist/sheet) anche il bordo alto è disponibile. Qui coprirebbe la testata senza un caso distinto. Usa destra per il dettaglio, sinistra per affinare l’elenco, basso a filo per una nota breve. Nessuna voce dimostrativa descrive un’offerta commerciale. Esegui `node scripts/check-foglio.mjs <percorso-playwright>` a 1440, 768, 390 e 320 px nei due temi. Controlla il contenuto dell’output dei cocktail, la X, Esc, il ritorno del focus, la riduzione del movimento e il codice copiabile.

## Scroller

29 dicembre 2026 · [Scroller](../studio/ScrollerPage.tsx) segue il template Button tra Griglia e Separatore. Le cinque demo ricevono le stesse sei immagini WebP generate per lo Studio in `studio/scroller/`. Sono esempi, indipendenti dalla landing. Verifica caricamento, proporzioni e raggiungibilità con `node scripts/check-scroller-images.mjs <percorso-playwright>`. Verifica la rotella anche ai bordi e il cambio di movimento durante un passo con `node scripts/check-scroller.mjs <percorso-playwright>`.

## Separatore

29 dicembre 2026 · Apri `#componenti/separatore` dopo Scroller. La guida di Button presenta due orientamenti e l’uso in Materiale Base. Il rientro di [Geist](https://vercel.com/geist/separator) serve per una cornice sovrapposta. Verifica che la linea raggiunga entrambi i lati interni del bordo fisico con `node scripts/check-separatore.mjs <percorso-playwright>` a 1440, 390 e 320 px nei due temi. Con Tab passa tra i due link senza fermarti sulla linea.

## Griglia

29 dicembre 2026 · Apri `#componenti/griglia` dopo Progress Bar. Le dodici varianti di [Grid](https://vercel.com/geist/grid) usano ComponentDocumentation come Button. Prova insieme il cambio di larghezza e il ritaglio delle guide. Le coppie occupano due righe sotto 40 rem e due colonne da 40 rem. A 64 rem la seconda coppia si sposta sulle ultime due colonne. In Cerca verifica la pagina, i dodici esempi e Buone pratiche. Dopo la build esegui `node scripts/check-griglia.mjs <percorso-playwright>` a 1440, 768, 390 e 320 px.

## Progress Bar

29 dicembre 2026 · Apri `#componenti/progress-bar` tra Misura e Griglia. [ProgressBarPage](../studio/ProgressBarPage.tsx) segue il template di Button. I sette esempi riprendono gli usi di [Geist Progress](https://vercel.com/geist/progress) con colori, dimensioni e movimento Loruni. I moduli in `studio/progress-bar/` alimentano sia le demo sia il codice copiabile.

Dopo la build esegui `node scripts/check-progress-bar.mjs <percorso-playwright>` a 1440, 390 e 320 px sui due temi. Prova gli estremi e le soglie dell’infusione, inverti a metà corsa, interrompi il movimento e avanza tra le fasi. Controlla il totale personalizzato, le dimensioni, la copia anche negata e la compilazione dei sette esempi.

## Misura

Apri `#componenti/misura` dopo Mostra altro. [MisuraPage](../studio/MisuraPage.tsx) usa il template di Button per le sette varianti di [Gauge](https://vercel.com/geist/gauge) e i tre esempi di [Pie Gauge](https://vercel.com/geist/pie-gauge). Le demo e il codice copiabile provengono dagli stessi moduli in `studio/misura/`. Cerca include anche Buone pratiche.

Da `#componenti/misura/spicchio` confronta il riempimento a quarti, regola la percentuale alle quattro dimensioni e verifica il colore ereditato accanto ai tre colori di stato. Controlla la direzione anche durante un’inversione e verifica il testo su entrambi i fondi.

Dopo la build esegui `node scripts/check-misura.mjs <percorso-playwright>` a 1440, 390 e 320 px sui due temi. Varia la percentuale fino agli estremi, confronta i due archi al 50% e alterna attesa e risultato. Verifica le interruzioni, il movimento ridotto, la copia e la compilazione dei moduli.

## Banner Immersiva

31 dicembre 2026 · #329. In `#componenti/banner` segui il template di Button senza configuratore. In Dimensioni confronta Small, Medium e Large a parità di messaggio. Seguono Con icona, Con azione, Con collegamento, Con chiusura e Disabilitato. Ogni esempio ha un’ancora, Cursor e il proprio modulo TSX copiabile. Mantieni le destinazioni `dimensioni`, `disabled` e `guida`. La chiusura riporta il focus al comando di visibilità. Solo la croce incrementa il conteggio annunciato di `onDismiss`.

In Disabilitato mostra soltanto avvisi interamente bloccati, inclusi icona, testo e comandi. Prova a parte i contenuti variabili, i campi vuoti e il blocco della sola azione con chiusura disponibile. Dopo la build esegui `node scripts/check-banner.mjs <percorso-playwright>` e i controlli del catalogo.

## Input

29 dicembre 2026 · [Input](../studio/InputPage.tsx) apre Campi di input in `#componenti/input`. La vecchia destinazione `#componenti/text-input` apre la stessa scheda. La guida riprende la suddivisione di [Geist](https://vercel.com/geist/input) nel template di Button. Cerca indicizza Dimensioni, Prefisso e suffisso, Campi divisi, Ricerca, Scorciatoia, Etichetta, Campi arrotondati, Icone, Visibilità della password, Campi disabilitati, Validazione, Sola lettura e Buone pratiche. Le demo usano Field, Label, Combobox e Action Button. Confronta i sei campi disabilitati in entrambi i temi. Testi e risultati rimangono nella pagina.

30 dicembre 2026 · In Icone confronta Autore e Indirizzo. La sagoma e @ restano in esempi separati. In Password digita e cancella il testo per verificare il divisore tra croce e occhio. In Campi divisi confronta +39 e +355. Per il sito scrivi solo il nome. Controlla che il protocollo attenuato sia inattivo, che l’estensione parta da .es anche in Disabilitato e che il menu accetti .co.uk e una scelta personale come .studio. Verifica anche i limiti del [dominio](../DESIGN.md#field-e-input). L’URL nativo resta nella prova isolata. Esegui `node scripts/check-input-icons.mjs <percorso-playwright>` e `node scripts/check-input-domain.mjs <percorso-playwright>`.

Per ogni componente che contiene un input, confronta i [testi fissi](../DESIGN.md#field-e-input) con il valore e con il campo disabilitato. Clic o tocco su persone, LOT-, -IT, https://, unità e conteggio di MultiSelect lasciano inattivi campo e menu. Le icone seguono il controllo. Dopo la build, `pnpm controls:dom` verifica le schede del catalogo, comprese le nuove, in entrambi i temi e con colori forzati. Per le interazioni esegui anche `node scripts/check-multiselect.mjs <percorso-playwright>`.

In Capienza e Lotto confronta l’esempio in corsivo con lo stesso dato digitato in tondo. Cancella per rivedere il segnaposto. Verifica che il testo fisso ai lati mantenga tinta e grafia e che il vero Disabled resti in tondo. Applica il confronto anche a Textarea, Select, ai campi di data e ora e a Cerca nello Studio. Prova la ricerca con `node scripts/check-studio-search.mjs <percorso-playwright>`.

Dopo la build esegui `node scripts/check-text-input.mjs <percorso-playwright>`, `node scripts/check-input-guide.mjs <percorso-playwright>` e `node scripts/check-text-input-autofill.mjs <percorso-playwright>`. Con `node scripts/check-input-segments.mjs <percorso-playwright>` cerca Francia e 44, cambia estensione e prova Invio, Esc e Tab fino a 320 px. Verifica su entrambi i temi il valore senza le parti fisse, Esc nella ricerca, la selezione della password, i messaggi all’uscita, il completamento nativo, il codice e i collegamenti. Per gesti e palette ripeti le prove di Action Button e Disabled. Con `node scripts/check-impulso-soft.mjs <percorso-playwright>` confronta clic, tocco e Tab anche su Number Input, Combobox, MultiSelect e i campi di data e ora. Verifica le etichette con le prove di Label, Textarea e Destructive Confirmation Input.

## Label

29 dicembre 2026 · In `#componenti/label`, tra Input e Number Input, la [scheda](../studio/LabelPage.tsx) usa il template di Button. Cerca include la pagina, Base, Con campo, Grafia originale, Campo disabilitato e Buone pratiche. Premi il nome del cocktail per scrivere e verifica la grafia di «pH». In Campo disabilitato mostra soltanto Guarnizione con valore Rosmarino, anche nel codice. Tab passa direttamente da «Mostra codice» di Grafia originale a quello del campo bloccato. Le prove restano locali.

Dopo la build esegui `node scripts/check-label.mjs <percorso-playwright>` a 1440, 390 e 320 px sui due temi. Controlla associazione, tastiera, tocco emulato, contrasto, interruzione di Impulso Soft, colori forzati, codice copiabile e copia negata. Per lo Studio pubblicato aggiungi l’URL con la barra finale.

## Number Input

30 dicembre 2026 · #294. In Contatore cancella Tavoli, Sedie o Vassoi. Invio o Tab segnalano l’errore e ripristinano l’ultimo numero confermato. Prova anche zero in Bicchieri e la croce in Prezzo. Conferma di nuovo, modifica o premi Esc per uscire dall’errore. Nessuna conferma del vuoto obbligatorio. In Peso netto, inizialmente vuoto, resta il suggerimento finché manca un numero valido da recuperare. In Tavolo e Bottiglie il vuoto è ammesso. In sola lettura verifica entrambi i comandi attenuati e copia il numero. Esegui `node scripts/check-number-empty.mjs <percorso-playwright>` sui due temi.

30 dicembre 2026 · #290. In [Contatore](https://studio.loruni.it/#componenti/number-input/contatore) confronta Tavoli, Sedie e Vassoi. Il meno, il numero e il più hanno la stessa altezza in ogni taglia. Al minimo verifica Disabled sul meno e prova il più per riattivarlo. Al massimo verifica il percorso inverso. In Superficie controlla anche che i comandi restino trasparenti. Esegui `node scripts/check-number-counter.mjs <percorso-playwright>` nei due temi.

30 dicembre 2026 · #290. In [Number Input](../studio/NumberInputGuide.tsx) il template di Input mostra undici esempi. I moduli in `studio/number-input/` e la [coppia disabilitata](../studio/NumberInputPage.tsx) alimentano sia le demo sia il codice copiabile. Cerca raggiunge anche Buone pratiche. Prova Superficie e Contatore nelle tre misure, i testi fissi con e senza divisori, le valute, le percentuali, i bordi arrotondati, gli esempi di ricetta e magazzino, i campi disabilitati, la validazione e la sola lettura. In Temperatura verifica che °C resti visibile mentre scrivi. In Ricetta conferma tre dosi e verifica 60 ml di succo di lime. Una bozza errata lascia intatte le quantità confermate.

Nel modulo di magazzino Prezzo è controllato e Bicchieri usa il valore iniziale. Verifica legge il modulo in memoria ed esclude il campo disabilitato. Alla modifica sparisce la spunta. Ripristina riporta anche l’ultima conferma al valore iniziale. Sono esempi locali con dati fittizi, senza invii o salvataggi.

- `src/components/NumberInput.tsx` accetta `value` oppure `defaultValue` di tipo `number | null`. Il vuoto è `null`. In modalità controllata riporta il valore di `onValueChange` in `value`. Le bozze complete entro i limiti e il vuoto aggiornano la scelta. Il testo incompleto o errato resta nell’editor. Escape ripristina anche il dato controllato. `onValueCommit` segnala la conferma con Invio, all’uscita o a ogni passo eseguito. Un campo obbligatorio vuoto blocca il modulo.
- `name` identifica un solo valore confermato, senza separatori di gruppo o unità. Con una bozza valida resta il dato precedente fino alla conferma. Una bozza pendente impedisce l’invio nativo. Un errore esclude il dato. Il vuoto facoltativo confermato produce una stringa vuota e lo zero produce `0`. `readOnly` permette la copia e conserva il dato nel modulo. `disabled` lo esclude.
- `number-model.ts` usa il formato locale di `Intl.NumberFormat`. Il formato iniziale è `decimal`, con locale `it-IT` e passo 1. `percent` usa punti percentuali, per esempio 12,5 per 12,5%. `currency` usa unità maggiori, EUR salvo diversa indicazione. Le cifre decimali ammesse derivano da `precision`, in sua assenza dalla valuta o dal passo. Con euro il passo 0,01 vale un centesimo. Il passo deve essere positivo e rappresentabile, come i limiti, alla precisione scelta. La digitazione non deve essere multipla del passo.
- Per sommare, il modello ricava le unità intere dalle cifre decimali. Rifiuta cifre eccedenti, gruppi irregolari, interi oltre il limite sicuro e perdite di cifre nel ritorno a `number`. Copia e incolla seguono il locale. All’ingresso nel campo il numero è modificabile senza gruppi e simboli. Su schermi stretti un importo che non entra per intero è riportato anche sotto il campo.
- `mode` accetta `superficie` o `contatore`. `size` accetta `small`, `medium` o `large` (iniziale). Su touch le aree attive arrivano almeno a Touch. `repeatOnHold` è disattivato salvo richiesta. La ripetizione del pulsante termina al limite, al rilascio, all’uscita del puntatore o all’annullamento.

Esegui `node --test scripts/number-input.test.mjs`, poi `pnpm studio:deploy` e `node scripts/check-number-input.mjs <percorso-playwright>`, `node scripts/check-number-guide.mjs <percorso-playwright>` e `node scripts/check-disabled-colors.mjs <percorso-playwright>`. Chrome a 1440 × 940, 390 × 844 e 320 × 740, entrambi i fondi, tocco simulato sui due stretti. Verifica anche il cambio di preferenza durante l’assestamento e l’interruzione della pressione. Completa con tastiera virtuale, tocco reale e lettore di schermo.

## Destructive Confirmation Input

29 dicembre 2026 · Apri la [scheda](../studio/DestructiveConfirmationInputPage.tsx) in `#componenti/destructive-confirmation-input` dopo Textarea. Il template di Button comprende Base, Disabilitato, Con errore e Buone pratiche. Base e Con errore riprendono [Geist](https://vercel.com/geist/destructive-confirmation-input). Prova Luna-07 con Invio o con il pulsante, correggi la maiuscola in Tramonto e verifica che Alba conservi il testo già digitato. La conferma è locale e ripetibile. La spunta di Button e l’annuncio accessibile si azzerano alla modifica. Il confronto con un campo identico disponibile resta nella [prova isolata](../scripts/disabled-reference.tsx).

Dopo la build esegui `node scripts/check-destructive-confirmation-input.mjs <percorso-playwright>` e `node scripts/check-destructive-action-modal.mjs <percorso-playwright>` nei due temi a 1440, 390 e 320 px. Controlla il testo esatto, il focus, gli errori, la disabilitazione, il movimento ridotto e il codice copiabile. Entrambi accettano l’URL dello Studio come ultimo argomento.

## Select

30 dicembre 2026 · Nei menu che scorrono fino al bordo il profilo resta esterno alla presa di Brace. A fine elenco verifica tutti e sei i pixel di larghezza dell’indicatore (RGB 231, 69, 29) e della traccia percorsa (RGB 244, 192, 179 su chiaro o 118, 47, 31 su scuro).

30 dicembre 2026 · In `#componenti/select/due-livelli` apri «Componi il servizio». Cerca un bicchiere e scegli Coppa. Riapri, aggiungi due guarnizioni e torna ai gruppi. Verifica le scelte al rientro e la chiusura con Esc. Copia l’esempio per riusare NestedSelect anche fuori da Filtri.

Esegui `node scripts/check-select-exploration.mjs <percorso-playwright>` dopo la build. Nei due temi verifica il fondo persistente della scelta, il fondo mobile di esplorazione, inversione, passaggio tra frecce e mouse, riduzione del movimento e livelli. Confronta anche i criteri e i valori di Filtri. In Studio/Sito web passa su «Sito web» e controlla che «Studio» conservi il fondo a contrasto invertito e che la freccia esterna rimanga visibile.

31 dicembre 2026 · Con `node scripts/check-select-confirm.mjs <percorso-playwright>` verifica il passaggio tra due scelte già visibili. Il valore cambia subito. A metà dei 400 ms il fondo è tra le due voci e le etichette sono ferme. Prova il rientro in 270 ms, la riapertura anticipata e la riduzione del movimento durante il gesto. Con Esc il rientro parte subito. In «Componi il servizio» controlla che il chevron ruoti e che entrando in «Bicchiere» e «Guarnizioni» e tornando indietro non compaia Brace in basso.

Con il mouse passa sulle voci e sulle icone. Verifica Hover e Press di Cursor e il cursore Disabled su Responsabile. In Fascia oraria trascina la presa di Brace fino in fondo e risali. La presa si allarga verso l’interno senza spostare le opzioni. Esegui `node scripts/check-select-pointer.mjs <percorso-playwright>` con le barre native visibili. Il comando controlla anche i pixel di indicatore e traccia sui due fondi. Aggiungi l’URL con barra finale per verificare lo Studio pubblicato.

Apri `#componenti/select` dopo Destructive Confirmation Input. Confronta Sospesa su entrambi i fondi. Usa Select per un elenco breve e definito. In Ruolo premi S per spostarti su Sala. Il campo non è editabile e la lista rimane completa. Controlla anche Aliquota IVA. Prova Verifica senza Ruolo, scegli una voce, riapri e passa dalla voce selezionata a una diversa. Verifica il fondo della scelta anche durante la pressione, annulla con Esc, cancella e ripristina. Cambia il turno per risolvere l’errore. Alterna caricamento e opzioni di Sede. In Fascia oraria prova una voce lunga, poi apri vicino al margine inferiore e cambia la dimensione della finestra.

Dopo `pnpm studio:deploy` esegui `node scripts/check-select.mjs <percorso-playwright>` con Chrome. Per la versione pubblicata aggiungi l’URL dello Studio con barra finale. A 1440, 390 e 320 px il controllo confronta superficie e ombra con Studio/Sito web, controlla la stessa selezione a contrasto invertito e verifica gruppi, tastiera, modulo, scroll e riduzione del movimento. A 390 px verifica anche i fotogrammi iniziale e finale di un menu più largo del campo. Il tocco è emulato. Prova separatamente lettore di schermo e dispositivo fisico.

## Combobox

Apri `#componenti/combobox` dopo Select. Usa Combobox per cercare in cataloghi ampi. Controlla la lente predefinita, il placeholder «Cerca un prodotto» e l’icona personalizzata in Vino. In Prodotto prova «am», seleziona il testo e sposta il cursore. La lista si filtra mentre scrivi. Solo in fondo → accetta il completamento predittivo e attiva Americano. Controlla il contorno, l’assenza del fondo di selezione e il valore del modulo ancora vuoto. Premi subito Invio e riapri per controllare il fondo della scelta. Ripeti modificando il testo dopo →. Invio da solo deve lasciare la scelta precedente. «ne» trova Negroni disabilitato e Spritz tramite «bollicine». «neg» lascia la sola voce disabilitata. Esc, Tab e clic esterno ripristinano l’ultima scelta. Prova anche cancellazione e reset.

Su entrambi i fondi controlla Fornitore senza completamento, Vino con filtro iniziale e Ingredienti con «cafe». La voce Café precede Sciroppo al café. Scorri Ingredienti con Brace e prova il cambio di direzione del menu. In Distillato sostituisci «g» con «ru» prima della risposta. Deve restare solo Rum. Scrivi «gi», attendi Gin, premi → e subito Invio. La selezione deve riuscire senza attendere una nuova richiesta. La simulazione è locale, senza connessioni.

Dopo `pnpm studio:deploy` (build e controlli locali) esegui `node scripts/check-combobox.mjs <percorso-playwright>` con Chrome. Verifica i due fondi a 1440 × 940, 390 × 844 e 320 × 740, anche con tocco emulato e movimento ridotto. Una seconda finestra Chrome con scrollbar visibili controlla spessore, stabilità e trascinamento. Ripeti `check-select.mjs`, `check-text-input.mjs` e `check-brace.mjs` con lo stesso argomento per le primitive comuni. Il test di composizione usa eventi sintetici. Prova separatamente IME di sistema, lettore di schermo e tocco fisico.

## MultiSelect

31 dicembre 2026 · #319. In Ghiaccio controlla i nomi a campo chiuso e il totale. Apri e togli Cubetti. Senza e Tritato devono separarsi, senza cambiare posto. Seleziona di nuovo Cubetti e controlla la continuità del fondo, i divisori e la rotazione da + a ×. Ripeti durante il movimento e con movimento ridotto. Verifica anche la ricerca dopo Esc e la leggibilità dei comandi con 300 scelte. Esegui `node scripts/check-multiselect-summary.mjs <percorso-playwright>` e le prove di esplorazione di Select e dei valori di Filtri.

Apri `#componenti/multiselect` dopo Combobox. In Cocktail verifica il campo vuoto, cerca «am», completa con Destra e scegli con ↓ e Invio. Cerca «bollicine» e aggiungi i risultati. Al massimo di due controlla che si possano rimuovere le scelte. Cerca anche in Selezionate e prova la cancellazione globale con un filtro senza risultati. In Bicchieri il minimo è uno. Prova il reset e verifica che FormData.getAll('cocktail') contenga solo le chiavi confermate.

In Cocktail, con quattro risultati e massimo due, verifica il messaggio senza pulsanti collettivi. Filtra per «am» per ottenere l’azione disponibile. In Bicchieri seleziona tutte e tre le voci e rimuovile una alla volta fino al minimo. La cancellazione totale resta assente. Premi due volte il testo informativo e controlla che il focus resti sul campo e il menu aperto.

Con `node scripts/check-disabled-pointer.mjs <percorso-playwright>` controlla su entrambi i fondi che pressione e rilascio sui campi disabilitati, sulle etichette e sulle frecce mantengano il gesto Disabled senza modificare il bordo o spostare il focus sul campo. La prova include il pulsante indisponibile nella scheda Cursor.

In Ingredienti passa da 250 a 300 a zero scelte. Verifica contatore e altezza, scorri fino all’ultima voce e controlla che solo la lista usi Brace. In Distillati cambia pagina tra due scelte e ritrovale entrambe in Selezionate. Nessun servizio esterno.

Dopo `pnpm studio:deploy` (sola build e controlli locali) esegui `node scripts/check-multiselect.mjs <percorso-playwright>` con Chrome. Fondi chiaro e scuro, 1440 × 940, 390 × 844 e 320 × 740, tocco simulato sui due stretti e movimento ridotto a 320. Verifica anche una voce intera e i comandi a 568 × 320, la presa della scrollbar con Chrome a barre visibili e il cambio di preferenza durante una riapertura. Ripeti le verifiche di Combobox, Select, Input e Brace indicate sopra. Completa con tastiera virtuale, tocco fisico e lettore di schermo su dispositivo reale.

## Filtri

29 dicembre 2026 · Apri `#componenti/filtri` tra MultiSelect e Date Picker. I sette esempi nel template di Button condividono il sorgente TSX con «Mostra codice». In «Filtrare la carta» combina Agrumato e Senza alcol per ottenere Alba. Cambia gusto in Erbaceo e verifica il messaggio senza risultati. Azzera per riottenere tutti e tre i cocktail. Le selezioni restano nella singola demo.

In `#componenti/filtri/multipli` scegli Gusto e seleziona Agrumato ed Erbaceo. Controlla i due fondi di selezione in Selezionate e i tre cocktail su quattro. Torna ai criteri e aggiungi Senza alcol per ottenere Alba. Con `node scripts/check-filter-values.mjs <percorso-playwright>` verifica anche altezza, icona e passaggio tra tocco, mouse e tastiera sui due temi.

Esegui `node scripts/check-filters.mjs <percorso-playwright>` dopo la build. Controlla ricerca, ritorno tra i livelli, modifica, rimozione, suggerimenti, contesto fisso, criteri permanenti, sì o no, interruzione del movimento, copia e compilazione degli esempi. Verifica anche le nove destinazioni con `check-studio-search.mjs`.

Nella prima demo a 390 × 844 porta «Aggiungi filtro» al centro dello schermo, scegli Base e digita «rum». Riduci l’altezza a 350 px. Il menu deve restare aperto con testo e focus nel campo e Rum visibile e selezionabile.

## Date Picker

In `#componenti/date-picker` confronta Data dell’evento e Data archiviata sui due fondi. Prova le quattro altezze e la larghezza ridotta. Digita 29022024, conferma con Invio e verifica che il modulo mostri 2024-02-29. Sostituisci l’anno con 2023, prova Verifica e ripristina con Esc. Una bozza incoerente deve bloccare anche requestSubmit e non lasciare la vecchia data in FormData.

Apri con ↓ o il pulsante calendario. Verifica le frecce, Home e Fine, Pagina su e giù e il salto annuale con Maiusc nei giorni. Apri mese e anno direttamente, cambia decennio, torna alla data senza spostare la selezione. In Disponibilità prova le due date estreme e il 14 febbraio escluso. In Prima apertura controlla i nomi inglesi e l’assenza dei giorni esterni. Prova Oggi, Cancella, Ripristina e la chiusura esterna.

In Disponibilità prova anche l’apertura dal testo e dall’icona con clic e tocco, Invio e Spazio. La superficie non accetta digitazione o incolla. Ripeti la scrittura in Data con limiti. Verifica che il calendario segua il fondo in tutte le griglie senza modificare Time Picker. Usa `node scripts/check-date-selection.mjs <percorso-playwright>` dopo la build, aggiungendo eventualmente l’URL dello Studio con barra finale.

`pnpm check` include `scripts/date-picker.test.mjs`. Dopo la build locale dello Studio esegui `node scripts/check-date-picker.mjs <percorso-playwright>` con Chrome. Verifica entrambi i fondi a 1440 × 960, 390 × 844, 320 × 640 e 568 × 320, fusi diversi, tocco simulato, movimento ridotto, inversione della chiusura, colori forzati e contrasto Disabled. Controlla separatamente la tastiera virtuale, il tocco fisico e la lettura delle date con un lettore di schermo.

## Time Picker

In `#componenti/time-picker` prova i due fondi, le quattro taglie e la larghezza compatta. In Inizio serata digita 2037 e premi Invio. Verifica deve mostrare 20:37. Sostituisci i minuti con 60, prova l’invio e premi Esc nel campo. La bozza non può lasciare in FormData l’orario precedente. Prova anche Cancella, Adesso e Ripristina.

Apri con ↓. Usa frecce, Home e Fine per la riga, Pagina su e giù per gli estremi disponibili. Invio o Spazio scelgono la cella. Passa da Ore a Gruppi e Minuti, poi torna indietro dai comandi superiori. Il focus si sposta indipendentemente dal bordo di selezione. In Turno notturno confronta 23:45 e 00:45. Il gruppo 10–19 delle 00 è bloccato perché 00:15 è escluso e il passo è 15. In Aperitivo controlla il passo di cinque minuti e Adesso senza arrotondamenti.

`pnpm check` include `scripts/time-picker.test.mjs`. Dopo la build locale esegui `node scripts/check-time-picker.mjs <percorso-playwright>` e la prova originale di [Date Picker](#date-picker) per le primitive condivise. Chrome su chiaro e scuro a 1440 × 960, 390 × 844, 320 × 640 e 568 × 320. Verifica il tocco emulato, la riapertura durante la chiusura, il cambio di preferenza del movimento, i colori forzati, il contrasto Disabled e lo scorrimento Brace. Completa con tastiera virtuale, tocco e lettore di schermo su dispositivo reale.

## Checkbox

In `#componenti/checkbox` confronta le quattro misure e i due fondi. Prova Tab e Spazio, il clic sul testo lungo e l’inversione rapida. In Guarnizioni, Menta è selezionata e Arancia libera. Limone resta selezionato e disabilitato. Verifica senza scelte e senza conferma per distinguere i due messaggi, correggi una scelta alla volta e ripristina. I dati del modulo rimangono nella pagina.

Dopo la build esegui `node scripts/check-checkbox.mjs <percorso-playwright>` a 1440, 390 e 320 px. Controlla quadrato, etichetta, focus, stato parziale, cambio della preferenza di movimento, validazione, FormData e reset.

## Radio Button

In `#componenti/radio-button` prova i due fondi. Da Ghiaccio verifica il gruppo vuoto, seleziona con Spazio e salta Tritato con le frecce. Ripeti la scelta e controlla che il modulo contenga un solo valore. In Formato usa le frecce orizzontali. In Bicchiere correggi la scelta controllata, poi ripristina il modulo. Guarnizione è disabilitato.

Dopo la build esegui `node scripts/check-radio.mjs <percorso-playwright>` e la prova invariata `node scripts/check-checkbox.mjs <percorso-playwright>`. A 1440, 390 e 320 px controlla dimensioni, nucleo, sincronizzazione, tastiera, form, colori forzati e preferenza di movimento.

## Choicebox

29 dicembre 2026 · In `#componenti/choicebox`, tra Radio Button e Slider, il template di Button mostra scelta singola, scelta multipla, un’opzione disabilitata e un gruppo disabilitato. I profili e le note aromatiche sono esempi locali. Prova il testo, il margine interno e l’indicatore. In Opzione disabilitata mostra solo Spezie. In Gruppo disabilitato mostra i due profili con Fresco selezionato. Nella prova isolata, verifica la selezione di Agrumi ed Erbe con Spezie bloccata. Riattiva il profilo, cambialo e bloccalo di nuovo. La scelta deve restare visibile.

Esegui `node scripts/check-choicebox.mjs <percorso-playwright>` dopo la build su entrambi i temi a 1440, 390 e 320 px. Verifica frecce, Tab, Spazio, tocco, contrasto, interruzione del rimbalzo, movimento ridotto, pannelli e copia. Per lo Studio pubblicato aggiungi l’URL con la barra finale.

## Switch

29 dicembre 2026 · In `#componenti/switch` dopo Split Button usa il template di Button. Cerca include cinque esempi e Buone pratiche. Da [Toggle di Geist](https://vercel.com/geist/toggle) riprendi l’impostazione immediata, la disponibilità, la misura e l’etichetta. Mantieni Switch, già usato per Scatto e per il tema, e i colori semantici di Loruni. In [Switch di Geist](https://vercel.com/geist/switch) le opzioni sono esclusive. La variante `Switch` con `options` accetta tre valori indipendenti dal tema. Nella demo mostra solo la capsula con le tre icone. Il cerchio si sposta senza scrivere la preferenza. La testata resta l’unico comando globale.

Con `node scripts/check-switch-guide.mjs <percorso-playwright>` controlla la scelta isolata, le frecce, lo Shaker durante il caricamento simulato della carta, l’annullamento, la copia e la compilazione. Prova le quattro misure su entrambi i fondi. Passa sulla riga in Off e On, poi esci. Il tratto ruota di 18° verso la prossima posizione e rientra. Controlla che il suo centro e il cursore restino fermi. Premi sul testo e sulla capsula. Solo il cursore si comprime e rimbalza come nello Slider. Inverti la direzione prima dell’arrivo e confronta i tratti orizzontale e verticale. Usa Tab e Spazio. In Acceso e spento, Dimensioni e Disabilitato mostra soltanto le capsule, con nomi accessibili tramite `aria-label`. Usa `label` per il testo visibile in Etichetta e descrizione. In Disabilitato mostra le due posizioni binarie bloccate e un solo Switch a tre scelte con l’opzione centrale disabilitata. Verifica nelle prove isolate i casi con due o tre posizioni non disponibili. Confronta i contrasti con Acceso e spento. Il modulo in `scripts/switch-reference.tsx` è riservato alla prova locale di invio e ripristino in `check-switch.mjs`.

Dopo la build esegui `node scripts/check-switch.mjs <percorso-playwright>` a 1440, 390 e 320 px. Controlla l’inversione durante la corsa, il cambio della preferenza di movimento, il focus, i colori forzati e i valori del modulo. Ripeti le verifiche di Checkbox e Radio Button. Con `node scripts/check-disabled-colors.mjs <percorso-playwright>` confronta entrambi gli stati bloccati con quelli disponibili. Verifica le [soglie dello Switch](../DESIGN.md#switch-scatto), i neutri di bordo, fondo, cursore, tratto ed etichetta e l’assenza di variazioni durante la pressione.

## Slider

31 dicembre 2026 · #311. In Controlli disabilitati di Slider e RangeSlider confronta traccia e cursori con il fondo di Input disabilitato e il riempimento con Link Disabled. Verifica anche Volume in Regolazioni e la posizione in Video prima della riproduzione. Nei due temi controlla che pressione e trascinamento lascino fermi valori e cursori. Con colori forzati deve vedersi anche la traccia fuori dalla selezione. Dopo la build esegui `pnpm controls:disabled`, `node scripts/check-disabled-embedded.mjs <percorso-playwright>` e le prove indicate in RangeSlider.

Dopo la build esegui anche `node scripts/check-elastic-recovery.mjs <percorso-playwright>`. A 390 px verifica la temperatura al primo fotogramma dopo un reset annullato e uno effettivo, poi interrompi il rimbalzo di Intensità. A 320 px tocca le opzioni Ghiaccio di Radio Button. Ripristinare il movimento subito dopo il gesto non deve avviare una nuova animazione.

In `#componenti/slider` confronta le quattro tracce e i due fondi. Prova pressione, trascinamento con inversione e rilascio. In Intensità confronta il dato corrente con l’ultima conferma anche tenendo una freccia premuta. Temperatura va da −10 a 10 °C a passi di 0,1. Verifica esclude Volume. Ripristina riporta i due valori iniziali. Luce ambiente è continua, senza numero a lato.

Dopo la build esegui `node scripts/check-slider.mjs <percorso-playwright>` in Chrome a 1440, 390 e 320 px sui due fondi. La prova confronta le coordinate durante il gesto, le unità, il focus, gli estremi, i valori del modulo e la riduzione del movimento. Il tocco è emulato. Completa sul dispositivo con lettore di schermo e tocco fisico.

## RangeSlider

Apri `#componenti/range-slider` dopo Slider. Confronta Default e Non disponibile nei due esempi. In Intensità tieni premuta una freccia, confronta l’ultima conferma e rilascia. Muovi entrambi gli estremi, portali a coincidere e separali. Prova la coppia negativa e decimale in Temperatura. Verifica e Ripristina agiscono solo nel modulo locale. Volume è escluso.

Dopo la build esegui `node scripts/check-range-slider.mjs <percorso-playwright>` e ripeti `check-slider.mjs`, `check-disabled-colors.mjs` e `check-switch.mjs`. Chrome su chiaro e scuro a 1440, 390 e 320 px controlla posizione, inversione, coincidenza, focus, form, movimento ridotto e colori forzati. Tocco emulato. Completa con tocco fisico e lettore di schermo su dispositivo.

## File Upload

31 dicembre 2026 · #310. Confronta ciascuna delle tre modalità disabilitate con Input nei due temi, anche con colori forzati. Verifica icona, testo, contatore, istruzione e bordo tratteggiato di Deposito. In Validazione controlla il contrasto di «Campione» e della dimensione sul fondo della riga, anche se il selettore è bloccato. Verifica Error per Menu.pdf e Alba.webp. Rimuovi il PDF, controlla che sparisca il rifiuto e ripristina il campione. Il tasto Riprova è riservato ad Alba.

Il 28 dicembre 2026 il titolare ha autorizzato la simulazione e il [contratto di sicurezza](FILE-UPLOAD.md). In `#componenti/file-upload` confronta Superficie, Deposito e Raccolta su entrambi i fondi. Prova Controlla a vuoto, aggiungi due immagini e rimuovine una. Trascina un file fuori e dentro Deposito. In Raccolta completa Aurora, riprova Alba e annulla. Verifica che il PDF rifiutato non si possa aprire né ritentare.

Dopo `pnpm studio:deploy` (sola verifica locale) esegui `node scripts/check-file-upload.mjs <percorso-playwright>` con Chrome. Prova i due fondi a 1440 × 940, 390 × 844 e 320 × 740, tocco emulato e movimento ridotto a 320. Il test di policy è incluso in `pnpm check`. Verifica separatamente dispositivo fisico e lettore di schermo. Nessun test client certifica il server.

## Fieldset

29 dicembre 2026 · La regola pubblica è in [Link, Disabilitato](https://studio.loruni.it/#componenti/link/disabled). Confronta Preferenze e Disabilitato nei due temi. Contenuto, ingombro e scelte coincidono. In Senza azioni finali solo Zenzero candito e il relativo suggerimento assumono la tinta di Link Disabled. Verifica con `node scripts/check-fieldset-disabled.mjs <percorso-playwright>` dopo la build, anche per i collegamenti annidati.

29 dicembre 2026 · Apri [Fieldset](../studio/FieldsetPage.tsx) dopo Feedback. I sette esempi nel template di Button riprendono le funzioni di [Geist](https://vercel.com/geist/fieldset) con i controlli Loruni. Prova a salvare le preferenze locali e individua la guarnizione esaurita. Verifica il nome accessibile senza titolo e l’indipendenza dei due gruppi, poi confrontali con il gruppo disabilitato. Seleziona un aroma per risolvere l’errore. Ripristina la ricetta e annulla per tornare alla variante.

Esegui `node scripts/check-fieldset.mjs <percorso-playwright>` dopo la build. Cerca comprende la pagina, i sette esempi e Buone pratiche.

## Feedback

Le sei varianti occupano cinque esempi. In «Prefisso e suffisso» affianca i due comandi con MessageSquareText e un unico modulo copiabile. La ricerca usa `#componenti/feedback/icone`. Anche i collegamenti precedenti `prefisso` e `suffisso` raggiungono lo stesso titolo.

29 dicembre 2026 · In `#componenti/feedback` prova le sei varianti richieste da [Geist](https://vercel.com/geist/feedback) nel template di Button. Lo Studio permette di provarle anche su schermi stretti. La demo non trasmette né persiste commenti. I metadati di esempio identificano solo la sezione della carta.

Dopo la build esegui `node scripts/check-feedback.mjs <percorso-playwright>` sui due temi a 1440, 390 e 320 px. Controlla le quattro espressioni, il commento, l’argomento con Select, la chiusura con Esc e il ritorno del focus, la posizione dei fumetti e il codice copiabile.

## Confine pubblico

Nella barra di navigazione il selettore Studio offre due collegamenti. Studio torna a `#panoramica` e Sito web apre `https://loruni.it/` nella stessa scheda. Solo le risorse interne dello Studio si precaricano al passaggio o al focus. La navigazione verso il sito avviene alla scelta esplicita, senza parametri né referrer.

`studio/main.tsx` avvia `studio/Studio.tsx`, che gestisce `#panoramica`, `#fondamenti` e `#componenti`. Ogni fondamento ha un indirizzo diretto, ad esempio `#fondamenti/raggi`. I campioni in `studio/foundations.tsx` leggono le variabili e gli alias dal CSS condiviso indicato in [DESIGN.md](../DESIGN.md). La composizione della copertina, i tempi di movimento e gli esempi d’uso sono scelte dello Studio.

In `#componenti/brace` prova le barre native nelle gallerie del marchio su fondo chiaro e scuro. Trascina fino a metà, esci lateralmente tenendo premuto e raggiungi il fondo. Le immagini devono restare allineate e la traccia percorsa deve seguire l’indicatore anche al ritorno. Controlla Tab, frecce, Pagina su e Pagina giù, rotella e tocco. Dopo entrambe le build esegui `node scripts/check-brace.mjs <percorso-playwright>`. Chrome deve mostrare le barre native. La prova misura i pixel della barra a riposo, a metà transizione e durante la presa. Aggiungendo l’URL dello Studio si verifica la versione pubblicata insieme alla home locale. Controlla l’ultimo pixel a destra sulla pagina e nelle gallerie e quello in basso nella tabella della Cookie Policy. Verifica che presa, indicatore e scia passino da 3 a 6 px. Entra dal terzo pixel, raggiungi il sesto a barra espansa e trascina. Controlla che al ritorno i contenuti restino fermi e che il quarto pixel non riattivi la barra. Nelle gallerie e nella tabella controlla che gli angoli restino liberi anche a metà corsa e a fondo pagina.

In `#componenti/text-input` prova i sei tipi sui due fondi con dati di fantasia. Dopo la build esegui `node scripts/check-text-input.mjs <percorso-playwright>` in Chrome per verificare misure, stati, selezione, comandi e tastiera a 1440, 390 e 320 px. Esegui anche `node scripts/check-text-input-autofill.mjs <percorso-playwright>` per il riempimento nativo con dati sintetici. Entrambe le prove accettano l’URL dello Studio come ultimo argomento. Verifica separatamente su dispositivo le tastiere, le maniglie e i suggerimenti del browser.

In `#componenti/textarea` prova il ridimensionamento del campo nei due temi. Aggiungi e cancella righe in Messaggio, incolla un elenco in Ingredienti e riduci la larghezza con una selezione attiva. Dopo la build esegui `node scripts/check-textarea.mjs <percorso-playwright>` a 1440, 390 e 320 px e `node scripts/check-textarea-autofill.mjs <percorso-playwright>` per il riempimento nativo su più righe. Per ripetere sullo Studio pubblicato aggiungi il suo URL con la barra finale. Prova anche lo scorrimento della ricetta in sola lettura.

Apri le schede da Componenti e torna all’indice dalla barra. Verifica che il corpo della scheda non ripeta il ritorno all’indice. Ripristina e Cambia scena sono comandi locali.

Button, Link e NavigationLink riassumono la scelta del controllo nelle Buone pratiche. Vedi [criteri di scelta](../DESIGN.md#comandi-riferimenti-e-percorsi) e [audit e limiti](CONTROLS-AUDIT.md). `pnpm check` verifica anche contratti TypeScript, alias, composizione e rendering. Dopo le due build, `pnpm controls:dom` usa Chrome di sistema (o `CHROME_BIN`) su loopback, senza installazioni. Quality esegue anche questo controllo. Pages mantiene il comando di build senza dipendere da Chrome.

In `#componenti/navigation-link` verifica le nove demo con codice copiabile e le dieci ancore. La barra e le direzioni usano gli stessi moduli dello Studio. Prova Carta, Eventi e Orari separatamente nei due menu. Le direzioni Alba e Tramonto simulano il clic, quelle a fondo pagina portano a Link e Breadcrumbs. I quattro stati e i dieci confronti disabilitati restano nelle prove isolate. Le [prove di NavigationLink](NAVIGATION-LINK.md#prova) coprono anche taglie, superfici, cronologia, ritorni Ghost e assenza di Visited anche nel footer.

In `#componenti/breadcrumbs` prova Essenziale. Cambia percorso, pagina corrente, icona, taglia e limite. Confronta il testo troncato con il nome completo. Apri i livelli intermedi con Invio o Spazio, muoviti con Tab o le frecce e torna al comando con Esc. Dopo la build esegui `node scripts/check-breadcrumbs.mjs <percorso-playwright>` a 1440, 390 e 320 px.

In `#componenti/link` verifica Varianti, Prefisso e suffisso, Nel testo, Nuova scheda e Disabilitato sui due fondi. In Disabilitato ripeti solo i due esempi di Varianti, senza icone, con e senza sottolineatura a riposo. Verifica gli stessi due esempi nel codice copiabile. Usa i moduli in `studio/link/` sia per le demo sia per il codice, adattando il percorso di importazione a `src/`. La demo simula la visita anche per la nuova scheda. La prova isolata apre le destinazioni W3C intercettate in locale, senza referrer. Verifica le cinque copie e le sei ancore con `node scripts/check-link-docs.mjs <percorso-playwright>`.

Le prove servono le destinazioni esterne in locale. Dopo le due build esegui `node scripts/check-link.mjs <percorso-playwright>` per Invio, tocco, menu contestuale, Scia, Impulso Soft e visita nativa. Ripeti con `check-link-content.mjs`, `check-link-colors.mjs` e `check-disabled-links.mjs` per geometria, contrasto, pixel della linea e blocco dei gesti. Solo nel documento di prova `scripts/link-reference.tsx` confronta i cinque stati, le coppie disponibile e disabilitato e le combinazioni delle tre opzioni.

In `#componenti/button` le otto demo usano Button senza CSS locale. Le ancore `#componenti/button/<sezione>` devono restare nella scheda anche su ricaricamento e cronologia. Dimensioni mostra tre pulsanti e Varianti quattro, uno per tipo alla misura predefinita. In Varianti mostra solo il testo, anche nel codice copiabile. La spunta compare solo dopo la conferma. Nessuna didascalia nei due gruppi. Mantieni i nomi accessibili e le altezze da token nelle Buone pratiche. In Prefisso e suffisso controlla lo spostamento speculare sulle tre taglie. In Disabilitato verifica i quattro tipi a misura media senza icone o didascalie, anche nel codice copiabile. Prova la conferma su chiaro e scuro in Varianti. Il vecchio frammento `stati` porta qui. Caricamento contiene sei shaker già attivi, tutti Primary nelle tre taglie con testo e con sola icona. Distingui i due gruppi con nomi accessibili, senza sottotitoli visibili. I dodici confronti tra tipi e taglie, quelli tra taglie disabilitate e tra tipi in caricamento, le sei attivazioni, la matrice dei 28 stati e la doppia icona restano solo nelle prove con `scripts/button-reference.tsx`. Verifica la spunta di 900 ms, il blocco e il ripristino. Apri Mostra codice e copia il modulo TSX in `src/Esempio.tsx` con il Design System caricato. Verifica con `node scripts/check-button-docs.mjs <percorso-playwright>`, `node scripts/check-button-lab.mjs <percorso-playwright>` e `node scripts/check-button-cursor.mjs <percorso-playwright>`.

Le anteprime e i confronti importano lo stesso Button. Gli stati visivi fissati per confronto non spostano il focus. Le attivazioni aggiornano solo la pagina corrente. Dopo la build eseguire `node scripts/check-button.mjs <percorso-playwright>` con Chrome installato. Aggiungere `https://studio.loruni.it/` come ultimo argomento per ripetere sul deploy.

Su Primary e Secondary osserva il perimetro mentre passi sul pulsante e tieni premuto. Il colore dell’onda deve arrivare fino al bordo. Verifica gli stessi stati nei campioni e confrontali con Outline. Usa `node scripts/check-button-edge.mjs <percorso-playwright>` per misurare i quattro lati e controlla con Tab che il focus resti visibile.

In `#fondamenti/movimento` prova Scia sui due link di esempio, su chiaro e su scuro. Applica la stessa simulazione delle schede dei componenti solo al riquadro di Scia. Controlla che il colore Visitato si azzeri uscendo da Movimento, che le altre voci dei Fondamenti restino navigabili e che la cronologia nativa funzioni nella prova isolata `scripts/check-visited-links.mjs`. Confronta il tratto con il colore del testo durante il passaggio e al ritorno. Il bagliore deve restare lieve e svanire all’arrivo. Dopo entrambe le build esegui `node scripts/check-scia.mjs <percorso-playwright>` in locale. Verifica i pixel della linea e della sfocatura, il ritorno, le inversioni, il focus, il primo tocco e la posizione delle copertine e dei controlli della landing.

Apri il primo link e usa Indietro, poi apri il secondo con Invio e torna indietro. Nei browser che registrano le visite cambia solo il colore. Dopo le due build esegui `node scripts/check-visited-links.mjs <percorso-playwright>` per verificare i pixel su chiaro e scuro, la home e le informative in profili Chrome temporanei. Puoi aggiungere l’indirizzo dello Studio come ultimo argomento.

In Movimento, sotto Scia, prova Impulso Soft con Tab e Maiusc + Tab. Il pulsante porta al campo di prova, modificabile anche con il tocco. Controlla il contorno a riposo, il passaggio rapido tra i due fondi, la scomparsa della sfumatura e il cambio delle preferenze durante l’impulso. Dopo entrambe le build esegui `node scripts/check-impulso-soft.mjs <percorso-playwright>`. Aggiungi l’URL dello Studio per ripetere sull’anteprima pubblicata mantenendo la home e il pannello cookie in locale.

Nella stessa pagina prova **Nebbia** sui due paragrafi. In **Campione tipografico** scegli Arimo a 14 o 18 px oppure Instrument Serif a 24, 32 (corsivo) o 40 px. Trascina su più righe, torna oltre la prima parola e rilascia. Controlla che il fronte svanisca senza aloni e che il colore resti uniforme tra le righe. Estendi la selezione con Maiusc e le frecce. Scorri fino a nasconderla e torna indietro. Verifica che il velo segua il testo e sparisca al cambio di pagina. In home prova separatamente il trascinamento su testo e sfondo.

Dopo entrambe le build esegui `node scripts/check-nebbia-type.mjs <percorso-playwright>` per verificare il titolo della home e i pixel del velo sui due fondi a 1440, 390 e 320 px. Come ultimo argomento puoi aggiungere l’indirizzo dello Studio.

In `#componenti/brace` seleziona il nome di una variante del marchio su ciascun fondo. Scorri la didascalia oltre il bordo, poi torna indietro. Il colore deve rimanere dentro il riquadro anche quando si vede solo parte della riga. Ripeti in orizzontale sulla tabella della Cookie Policy. `node scripts/check-nebbia-brace.mjs <percorso-playwright>` confronta i pixel esterni e il testo selezionato al rilascio, all’uscita e al rientro. Puoi aggiungere l’indirizzo dello Studio come ultimo argomento.

Dopo entrambe le build esegui `node scripts/check-nebbia.mjs <percorso-playwright>`. Aggiungi l’URL dello Studio per ripetere su Pages mantenendo locale la prova della home. Lo script copia una frase pubblica dell’anteprima e la incolla in una scheda vuota. Se la pressione prolungata non seleziona neppure un paragrafo HTML di controllo, segnala il gesto come non verificato e controlla separatamente resa e scorrimento. Su dispositivo fisico verifica anche le maniglie e il menu di copia.

Per la posizione nelle quattro varianti, la conferma e l’assenza di sottolineatura eseguire anche `node scripts/check-button-motion.mjs <percorso-playwright>` e `node scripts/check-button-surface.mjs <percorso-playwright>` con la stessa opzione per il deploy. `node scripts/check-button-wave.mjs <percorso-playwright>` confronta il centro e i bordi nei fotogrammi di passaggio, tenuta e rilascio.

`node scripts/check-button-active.mjs <percorso-playwright>` confronta il movimento interno durante la tenuta, gli Active delle quattro varianti e la pressione reale anche con movimento ridotto. Accetta lo stesso URL opzionale.

Durante i 900 ms della spunta lo stesso pulsante ignora ulteriori attivazioni, anche da tastiera. Verificare anche `check-button-smoke.mjs`, `check-button-hover.mjs` e `check-button-return.mjs` con gli stessi argomenti. La conferma è locale. Per un modulo reale bloccare l’azione durante la richiesta con `loading` e gestire limiti di frequenza e invii duplicati sul server.

1 gennaio 2027 · #339. Cursor è attivo in tutto lo Studio quando il dispositivo consente il puntatore preciso e le preferenze non richiedono il fallback. Prova navigazione, ricerca, finestre, testi selezionabili del codice, comandi, stati e gallerie con `node scripts/check-studio-cursor.mjs <percorso-playwright>`. Aggiungi `https://studio.loruni.it/` per la versione distribuita.

1 gennaio 2027 · #334 e #336. In `#componenti/cursor` le illustrazioni SVG Tramonto, Eclissi e le due varianti di Onde concentriche, Chiaro e Scuro, servono a provare [Vortice](MOTION.md#cursor-e-smokeeffect-nello-studio). Trascina sull’immagine con il tasto principale premuto o con un dito. Il passaggio libero, i titoli e i pulsanti non generano fumo. Su touch la scena accetta il disegno a un dito e lo zoom a due dita. Dal cielo scuro al sole, la scia passa gradualmente dal chiaro allo scuro. La stessa variazione segue le foto e il fotogramma visibile nel lettore. Verifica i pixel lungo un unico tratto con `node scripts/check-cursor-contrast.mjs <percorso-playwright>`.

Inserisci `SmokeEffect` dopo la grande immagine in un contenitore posizionato e ritagliato sui suoi bordi. Sono ammesse le foto della home, le illustrazioni della scena, le foto grandi di Scroller e i video. Il lato corto del media deve misurare almeno 128 px. Escludi marchi, miniature, controlli e sfondi, anche quando si passa sopra il testo durante un tratto. Video include già il canvas nel riquadro del filmato. Il trascinamento di almeno 5 px sul video disegna senza attivare il clic. Sulla home e sui video conserva lo scorrimento verticale.

Per controllare la permanenza, il bianco, la trasparenza e lo stop del fumo usa `node scripts/check-cursor-smoke.mjs <percorso-playwright>` su Scuro. I 20 SVG del cursore sono condivisi con la landing. Esegui anche `node scripts/check-cursor-lens.mjs <percorso-playwright>` per verificare su Eclissi i pixel invariati al passaggio, l’assenza di lente e i gesti del puntatore nativo. Esegui `node scripts/check-cursor.mjs <percorso-playwright>` dopo la build, poi ripeti aggiungendo `https://studio.loruni.it/`. Il confronto dei pixel in Chrome include il ripristino dell’immagine a riposo. Controlla anche visivamente le correnti e il contrasto sui quattro fondi.

In `#componenti/text-input` verifica anche il puntatore di sistema con suggerimenti aperti. In una finestra di Chrome per Windows a scala 100%, 1440 × 940, usa un profilo temporaneo con un indirizzo di prova. Su entrambi i fondi passa su Nome, fai clic e lascia il mouse nel campo. Verifica che il menu nativo sia visibile sotto il campo. Sposta il mouse di 2 px nel campo, poi chiudi il menu con Esc. Prima, durante e dopo, Windows deve mostrare lo stesso Text di 24 × 24 px con centro (12, 12). Controlla l’immagine con `GetCursorInfo` e `GetIconInfo`. Il solo CSS calcolato e la compilazione diretta del campo non dimostrano quale cursore mostri il browser col menu aperto.

Verifica anche l’uscita dal campo. Prima del clic registra l’immagine di Rest nel margine interno del riquadro, 10 px a sinistra di Nome a metà altezza. Passa su Nome, fai clic e, con i suggerimenti aperti, torna sullo stesso margine e rientra in Nome. Verifica che il menu rimanga aperto e che le immagini di Rest e Text coincidano con quelle registrate a menu chiuso. Dopo Esc verifica ancora Rest sul margine. Entrambi i cursori devono risultare visibili, distinti e centrati a (12, 12). Ripeti su chiaro e scuro. Sopra il menu nativo il cursore resta sotto il controllo del browser. Fuori dalle anteprime verifica il gesto dello Studio.

Per i quindici esempi esegui `node scripts/check-cursor-destinations.mjs <percorso-playwright>` e `node scripts/check-cursor-previews.mjs <percorso-playwright>` con lo stesso URL opzionale. Controlla le inversioni rapide e il cambio del simbolo a mouse fermo durante il caricamento, l’apertura degli ingredienti e la pausa del filmato. In `#componenti/cursor/video` il comando è esterno. In `#componenti/video` prova anche il clic diretto. Verifica inclusioni ed esclusioni con `scripts/check-cursor-media.mjs` e `scripts/check-home-cursor.mjs`.

Esegui `node scripts/check-cursor-slider.mjs <percorso-playwright>` in Chrome a 1440 × 960 nei due temi. Tieni premuto su Default in Slider e RangeSlider, esci dall’asse verticale e inverti la direzione. Il punto deve seguire solo la presa attiva. Controlla il ripristino anche all’annullamento, alla perdita del focus della finestra e al cambio delle preferenze. L’ingresso delle due schede mantiene l’asse fermo durante la dissolvenza. Verifica tastiera, touch emulato, estremi coincidenti, disabilitazione e ripristino con `scripts/check-slider.mjs` e `scripts/check-range-slider.mjs`.

Su Eclissi Chrome può produrre leggere differenze cromatiche anche a scena immobile. Il 28 dicembre 2026 il titolare ha approvato una tolleranza massima di 2 livelli su 255 per canale RGB solo su Eclissi a riposo e in movimento ridotto in `check-cursor.mjs` e al passaggio in `check-cursor-lens.mjs`. Ogni valore alpha deve coincidere. Verifica anche che la precedente rifrazione fallisca e che la lente sia assente. Alpha del fumo nullo a riposo, nodi rimossi in movimento ridotto e confronto identico su Chiaro e Scuro.

Per la diagnosi a freddo eseguire `node scripts/measure-cursor.mjs <percorso-playwright>` con lo stesso URL opzionale. Cinque avvii distinti di Chrome a 1440 × 960, movimento libero dopo 500 ms e 75 posizioni con pause di 15 ms. Registrare tutti i risultati, inclusi i picchi. Gli intervalli fra callback di animazione dipendono anche da GPU e frequenza del display. La prova non misura la latenza fisica del puntatore. Per il primo gesto controllare anche la pagina appena visibile, prima del termine dell’ingresso.

Per usare un componente autorizzato importarlo dalla sorgente comune, come `src/components/Brand.tsx`. Aggiungere solo asset necessari alla lista in `studio/vite.config.ts`. Non importare l’ingresso del sito o moduli interni.

`studio/_headers` limita connessioni, indicizzazione e cache. Questi header non sono autenticazione. Trattare HTML, JS, CSS e asset come leggibili da chiunque. I test verificano isolamento e indicatori noti di divulgazione. Controllare anche manualmente i contenuti e i file introdotti a ogni modifica. Non inserire segreti, riferimenti interni o dati di approvazione nel client.
