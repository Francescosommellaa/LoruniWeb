# Audit di Button, Link e NavigationLink

28 dicembre 2026 · LoruniWeb · [#56](https://github.com/Francescosommellaa/LoruniWeb/issues/56).
Sorgenti iniziali `7f3415b`, riallineate a `0c1181e` e `a65c2c3` includendo Select e il suo aggiornamento Cursor e Brace. Vedi [scelta e stati](../DESIGN.md#comandi-riferimenti-e-percorsi), [navigazione](NAVIGATION-LINK.md) e [movimento](MOTION.md#navigationlink).

## Riscontri e interventi

- NavigationLink importava tipi da Button e Link e applicava la classe di Link alle superfici. Ora ControlSurface possiede taglie, varianti, icone di superficie e onda. I nomi storici interni come `button-glyph` appartengono alla primitiva. Le classi pubbliche sono separate. Geometria, Impulso Soft, motore dell’onda e token restano quelli esistenti.
- Il confronto automatico dell’URL interessava anche CTA e ritorni. Ora solo le voci con `matchLocation` osservano indirizzo e cronologia. Il router può indicare la posizione per gruppi e alias. Un’azione di pressione non imposta Current.
- «Scorri» e «Scegli il tuo gusto» erano Link di contenuto. Il titolare ha approvato la conversione in NavigationLink senza Visited conservando Scia. Testo, linea a riposo, area attiva e disposizione dell’icona usano la stessa primitiva dei riferimenti.
- La validazione delle destinazioni era diversa sulle due ancore. Tipi, controllo a runtime e analisi statica condividono le regole in `control-contract.ts`. Sono ammessi riferimenti relativi, frammenti significativi, HTTP(S), mailto e tel. Una nuova scheda mantiene la destinazione nativa, esclude opener e viene annunciata.
- Il primo audit JSX vedeva soprattutto i nomi espliciti. Rimane in esecuzione insieme alle nuove prove. Le tre schede usano un unico confronto in `studio/ControlChoice.tsx`.

## Aggiornamento di Button

29 dicembre 2026 · [#114](https://github.com/Francescosommellaa/LoruniWeb/issues/114). La [scheda Button](STUDIO.md) ha sostituito il configuratore e Ripristina dell’inventario precedente con otto esempi. Le ancore usano NavigationLink e i pulsanti di prova registrano azioni locali. Copia usa Button e conferma solo la scrittura riuscita. Forme, icone e caricamento con testo fanno parte di [Button](../DESIGN.md#button).

## Inventario per funzione

29 dicembre 2026 · [#104](https://github.com/Francescosommellaa/LoruniWeb/issues/104), base `0eccda1`. I comandi per aprire il consenso appartengono al sito. Quelli dentro il pannello appartengono a CookieConsent. Le classi di pagina conservano gli ingombri, mentre Button e ControlSurface gestiscono pressione, Onda e ritorno. Il gruppo `dark-controls` applica i colori dei controlli trasparenti disponibili ai soli figli diretti. La griglia di Button, Link e NavigationLink in Studio usa un solo fondo `--preview-grid`.

| Ambito e sorgenti | Scelta ed eccezioni |
| --- | --- |
| Landing, `src/Home.tsx` | Button apre e chiude il menu, cambia foto ed espande i gusti. NavigationLink indica la sezione solo nel menu, incluso Contattaci. Esplora i cocktail, Torna in alto e le due direzioni con Scia sono percorsi senza posizione. Link per l’indirizzo email. L’ancora sul marchio conserva la grafica e chiude il menu senza annullare il salto. Il salto al contenuto è nativo. |
| Footer e informative, `SiteFooter`, `LegalLayout`, `PrivacyPolicy`, `CookiePolicy` | Dal 29 dicembre 2026 NavigationLink per le due informative nel footer. NavigationLink per il ritorno al sito e l’indice con frammenti. Ancore native per marchio, salto e riferimenti nei paragrafi, con sottolineatura, selezione e lettura senza JavaScript. `CookiePreferences` usa Button Ghost sottolineato nel footer e Primary nelle informative, con `aria-haspopup="dialog"` e lo stesso gestore. Il pannello gestisce i propri controlli e riceve ancore HTML da costanti in `legal-config.ts`. |
| `public/logo/index.html` | Documento statico senza React. L’ancora apre l’SVG originale, con sottolineatura e focus nativo stilizzato. Foglio Figma e font locali. |
| Studio, `Studio.tsx`, `ComponentsLink` | NavigationLink per barra, copertine, indici, rimandi di percorso, ambiente, Componenti, Precedente e Successivo. La barra e l’indice di Fondamenti seguono il router. Il selettore indica l’ambiente con `true`. Restano nativi marchio, pulsante popover e salto al contenuto. Quest’ultimo porta il focus al main senza sostituire la route hash. Il preriscaldamento su focus o passaggio non attiva link. |
| Studio, schede Button, Link e NavigationLink | I pulsanti di prova e Ripristina modificano lo stato locale. Dimensioni usa NavigationLink. I campioni Link sono esterni o dentro il testo. I menu e le coppie dimostrative indicano la pagina, le altre anteprime sono percorsi. Le tre opzioni di Link usano Checkbox controllate di taglia Touch. I selettori HTML del configuratore Button conservano l’interazione nativa prevista dalle prove di stato. |
| Studio, `foundations`, `CursorPage`, `CursorPreviews` | Link per le specifiche esterne in Scia. NavigationLink nelle schede Cursor. Button porta il focus al TextInput su scuro o cambia scena. Slider Touch regola la percentuale a passi di 5 con un solo output visivo associato e valore accessibile. Restano nativi details/summary, selettore tipografico di Nebbia e replay delle scene con movimento ridotto. |
| Campi e schede correlate | TextInput e Textarea usano i controlli nativi con etichette e comandi interni di cancellazione o visibilità. Select mantiene il trigger combobox associato alla listbox, le opzioni, il pulsante di cancellazione e il select per il modulo. Verifica, Ripristina e cambio dello stato di caricamento nella scheda Select sono Button. Nessuna modifica ai campi. |

## Confronto del 29 dicembre · #104

Base `0eccda1`. Compilare sito e Studio con `pnpm studio:deploy`. Usare Chrome, i tre viewport indicati sotto e la stessa installazione di Playwright per entrambe le build.

- In Privacy Policy confrontare `.legal-preferences` e `.cookie-preferences` dopo il caricamento dei font. Prima mancavano variante e canvas su entrambi i pulsanti. Dopo compaiono Primary e Ghost con Onda. Ingombri invariati di 197 × 48 e 113 × 48 px. Nei ritagli a riposo del footer coincidono tutti i pixel. Sulle informative variano 48 pixel ai bordi arrotondati. Identiche le 18 misure di `check-control-geometry` della home.
- Su Link, Movimento e Cursor contare rispettivamente `.link-options .loruni-checkbox input`, `.impulso-study .loruni-field[data-surface=dark] .text-input input` e `[data-preview=drag] .loruni-slider input`. Da 0, 0, 0 a 3, 1, 1. Esercitare le opzioni, il ritorno del focus e i 21 valori con `check-link-content`, `check-disabled-links`, `check-impulso-soft`, `check-cursor-previews` e `check-cursor-frames`.
- In una sessione pulita rifiutare i facoltativi, aprire dal footer e dai due articoli con Invio o tocco, verificare gli interruttori facoltativi spenti e chiudere con Esc. Controllare separatamente il comando Personalizza del banner. Verificare anche HTML, indice, metadati e lettura delle informative e apertura di `/logo/` senza JavaScript.

### Prove approvate dal titolare per #104

Eseguire `node scripts/check-system-usage.mjs <playwright>` e `node scripts/check-ghost-start.mjs <playwright>` dopo entrambe le build. Per il confronto negativo usare le stesse prove sulle build della base `0eccda1`.

| Prova | Criterio iniziale e riscontro | Criterio approvato e controllo negativo |
| --- | --- | --- |
| Comandi del consenso | FAIL sulla home, 2 anziché 1 includendo Personalizza. | Contare separatamente banner e sito. Controllare anche il totale, il comando del footer, i comandi nelle informative e la presenza di opzioni facoltative spente. PASS sul consolidamento. Sulla base falliscono le verifiche di Button, Checkbox, TextInput e Slider. Un comando extra fuori dai due ambiti fa fallire il totale, 3 anziché 2. |
| Posizione Ghost | FAIL, coordinata verticale da 84,6 a 80 px durante l’ingresso dell’articolo. | Confrontare posizione relativa all’articolo e dimensioni, misurate nello stesso fotogramma. PASS sul consolidamento. In una copia della build uno spostamento di 1 px sul solo link nel CSS servito produce FAIL. La CSP impedisce di simulare lo spostamento con uno stile inline. |
| Avvio Ghost | FAIL, Chrome ha esposto 579,3000000000001 ms per il fotogramma 579,3 ms. | Confrontare in microsecondi interi e verificare anche `pending === false`. PASS sul consolidamento. La prova respinge un ritardo di 1 µs, un avvio mancante e una transizione ancora in attesa. Sulla base tutte e tre le transizioni risultano in attesa. Durate di 560, 650 e 210 ms, osservazione a 720 ms e arresto con movimento ridotto invariati. |

## Prove riproducibili del 28 dicembre

Usare Node 24, le dipendenze bloccate e Chrome di sistema. Per gli script browser passare il percorso di Playwright già installato come ultimo argomento. I tre viewport di riferimento sono 1440 × 960, 390 × 844 e 320 × 740, con touch emulato sui due più stretti.

| Prova | Evidenza locale |
| --- | --- |
| `node scripts/contract-check.mjs web --preflight <messaggio>` | PASS per il consolidamento e le due modifiche alle prove autorizzate separatamente. |
| `pnpm controls:types`, `node --test scripts/controls.test.mjs` | FAIL iniziale. Sette divieti TypeScript non producevano errore, mancava il confronto esplicito, passavano ruolo e schemi non validi. PASS finale. Prove negative su alias, spread, chiavi calcolate, intermedi, funzioni, icone, frammenti, ruoli, destinazioni e CSS di visita. |
| `pnpm studio:deploy` | PASS locale. Include `pnpm check`, compilazione, lint e isolamento dei due output. Nessun caricamento da questo comando. |
| `pnpm controls:dom` | FAIL iniziale sulla doppia classe della superficie Contattaci. PASS su nove indirizzi delle build in Chrome. Cookie Policy controlla un Current su gestore e zero su titolare, inesistente in questa pagina. Il titolare ha approvato la correzione della nuova prova prima della sua integrazione. Quality esegue il controllo dopo le due build. |
| `node scripts/check-link.mjs <playwright>` | PASS con il vecchio selettore su 7f3415b. La prova aggiornata con approvazione ha dato FAIL sulla stessa build per la classe residua e PASS dopo la separazione. Le tre superfici richiedono le classi di navigazione e superficie, escludono quella di Link e conservano i controlli su indirizzo, canvas e ingombro. |
| `node scripts/check-control-geometry.mjs <playwright>` | PASS. Eseguire lo stesso script su entrambe le build e confrontare stdout. Identiche le 18 righe relative a sei controlli per tre viewport, inclusi rettangoli, tipografia, colori, raggi, margini e icone a riposo con movimento ridotto. SHA-256 locale del resoconto in PowerShell `EF37A66A4758176C48233B10D9B4AA4E0DA4AF00A34707513E9757A33B5E02BF`. |
| `node scripts/check-scia-navigation.mjs <playwright>` | La prova aggiuntiva ha rilevato FAIL su touch-action nella prima conversione. Esclusa la variante Scia dalla regola manipulation, PASS con auto. Verificati avanzamento, pressione, frammento, unica posizione nel menu, Indietro e assenza del colore di visita sui pixel del testo. |

Altre prove PASS con `node scripts/check-<nome>.mjs <playwright>`. Prima e dopo per `button`, `navigation-states`, `navigation-link`, `link-content`, `visited-links` e `scia`. Verifiche complementari per `button-links`, `component-ghost`, `button-active`, `button-wave`, `button-motion`, `button-surface`, `button-edge`, `impulso-soft` e `geometry`. Controllati anche visibilità del confronto nelle tre schede, assenza di overflow orizzontale ed errori di pagina nei tre viewport.

## Limiti

L’analisi segue import locali nominati, variabili, oggetti, rami e ritorni risolvibili. Non dimostra lo scopo di ogni callback, i valori costruiti a runtime, il risultato di componenti esterni, portali, mutazioni successive o tutti i percorsi possibili. Valutare manualmente gli effetti dei gestori delegati e la funzione reale di ogni nuova destinazione. La validazione sintattica non verifica disponibilità o proprietà delle risorse. Il DOM copre gli stati esercitati. Il colore di visita dipende dal browser e non si deduce dal CSSOM. Il menu contestuale è verificato tramite evento non annullato. NON VERIFICATO su dispositivi fisici, con lettori di schermo e su altri motori.
