# Audit trasversale del Design System Loruni

29 dicembre 2026 · [Issue #100](https://github.com/Francescosommellaa/LoruniWeb/issues/100) · Base `f90700c` su `loruni-dev`. Fonti [DESIGN](../DESIGN.md), [MOTION](MOTION.md), [Studio](STUDIO.md) e [contratto dei controlli](CONTROLS-AUDIT.md).

Le 20 schede dell’indice sono state aperte in Chrome a 1440, 390 e 320 px. Per i 15 componenti con Disabled nella base `f90700c` il confronto usa la stessa configurazione iniziale nei quattro casi disponibili e bloccati, su chiaro e scuro. Per le altre schede valgono i contesti realmente esposti, compresi gli esempi di Movimento. Le misure usano la base di 16 px. Le immagini sono ritagli delle build locali a 1440 × 940.

La [#101](https://github.com/Francescosommellaa/LoruniWeb/issues/101) ha esteso Disabled a Link e NavigationLink durante l’audit. Dall’integrazione di `6f67d40` le schede con il confronto sono **17 su 20**. Le altre tre sono Brace, Cursor & Smoke Effect e BackToTop. Si verificano nei rispettivi contesti di scorrimento e trascinamento.

## Verifica del riuso

Dal 1 gennaio 2027 ogni audit del Design System comprende il Motion System. La procedura vale anche per le anteprime e le nuove varianti.

1. Esegui `pnpm motion:check`. Il controllo include `check-motion-ownership.mjs` e segnala anche le transizioni locali costruite con token condivisi. Confronta i consumatori di ciascuna primitiva con i controlli in catalogo. Cerca anche copie rinominate, timer, proprietà CSS animate e simulazioni nelle guide.
2. Per ogni famiglia documenta origine, bersaglio, curva, intensità, dissolvenza, attivazione e condizioni di arresto. Giustifica le differenze per funzione. Unifica i meccanismi duplicati alla fonte. Registra eventuali eccezioni e approvazioni.
3. Dopo le build esegui `node scripts/check-shared-motion.mjs <playwright>`, `check-motion-catalog.mjs`, `check-motion-primitives.mjs`, `check-motion-snippets.mjs`, `check-motion-line.mjs`, `check-motion-interruptions.mjs` e le prove specifiche dei consumatori. Per ogni nuovo gesto verifica che Movimento permetta di provarlo sul componente e offra sia il codice della demo sia una ricetta di riuso compilabile e il riferimento alla guida o, per effetti di pagina, un percorso per attivarlo nel contesto reale. Confronta riposo, fotogramma intermedio, inversione, uscita e ripristino nei due temi, con tastiera, mouse, tocco e movimento ridotto. Verifica i colori forzati sugli effetti coinvolti.
4. Registra gli esiti e le prove negative. Lo script statico individua parametri locali e controlla collegamenti noti. Non riconosce da solo due effetti equivalenti né certifica il comportamento.

## Cosa è cambiato

| Riscontro riprodotto | Correzione | Prova osservabile |
| --- | --- | --- |
| Su scuro Ghost e Outline passavano da inchiostro 250/250/250 a 29/29/33 sulla stessa superficie scura visibile dentro l’Onda. | Nel confronto Studio i due comandi disponibili conservano l’inchiostro chiaro. Riutilizzano Neutral 800 ed Earth 800. Nessun cambiamento alla funzione del canvas, al Disabled o al tema chiaro. | La freccia e la scritta restano distinguibili anche nella zona di pressione trasparente. Contrasto verificato su entrambi i colori del fronte. |
| Dopo l’integrazione, nella scheda NavigationLink su scuro, “Ombre” e l’icona Home disponibili avevano contrasto 1,07 al passaggio e 1,12 in pressione. | Stessi ruoli dei controlli trasparenti disponibili sul fondo scuro di Studio. Le voci prive di superficie, i colori a riposo e Disabled restano invariati. | Ora 9,15 al passaggio e 12,88 in pressione. La prova aggiunta ha segnalato tutti e quattro i casi prima della correzione. |
| Le icone iniziali assolute partivano a 12 px dal perimetro, quelle nel flusso a 13. Select lasciava sempre 13 px alla fine mentre il corrispondente comando di apertura variava con la taglia. | Un’unica scala in `Field.css`. Le decorazioni iniziano a bordo 1 + spazio 12 e precedono il testo di 8 px. Il centro del simbolo finale si allinea al centro del comando quadrato. | Distanze finali 8, 10, 12 e 16 px per Compact, Default, Touch e Large. Restano invariati altezza, raggio e area di presa. |
| Nella prova Guarnizioni, togliendo Menta e scegliendo Verifica, il pulsante scendeva di 40 px a 1440 e di 60 px a 390 e 320. | Checkbox e gruppo riservano il testo noto prima della validazione con lo stile di Field. L’errore di gruppo ha la stessa icona e tipografia di RadioGroup. | Scarto inferiore a 1 px durante errore e recupero sui due fondi. Nessun messaggio preventivo nell’albero accessibile. L’errore di gruppo resta distinto dal required della conferma. |
| A 100 ms i comandi di MultiSelect erano opachi al 100%, le opzioni al 12%. Il testo dei filtri appariva schiacciato. | Entrambe le barre di comandi partecipano alla comparsa e al rientro di Sospesa senza entrare nella listbox. | Opacità di barra e prima voce pari a 0,120 a 100 ms, 0,646 a 150 ms e 1 a 270 ms. |
| Per lo stesso spostamento orizzontale di 4 px l’indice usava 220 ms e le altre frecce 210 ms. | `--icon-motion` per comandi, ritorni, link dimostrativi e percorsi equivalenti. Tolta la regola di trasformazione indiscriminata sugli SVG di tutte le ancore. | 210 ms, `ease-in-out`. Frecce di ritorno a sinistra e di avanzamento a destra, senza traslare il testo. |
| Al cambio live di movimento rimanevano transizioni CSS in corso sui riempimenti elastici, sul cerchio di ritorno, sulla testata, sullo spessore di Scia e sul fronte di Nebbia. | Esclusione esplicita della transizione di base sugli elementi coinvolti. La regola animata si applica solo quando consentita. | A metà gesto il cambio chiude l’animazione. Il cerchio misura 48 px, la linea premuta 2 px, la selezione resta presente e la testata raggiunge il bordo. Nessun replay al ripristino. |
| Il primo aggiornamento di Onda cancellava il canvas da 1 × 1 prima ancora di avere una maschera. In una traccia il primo `clearRect` ha occupato 66,8 ms. | Finché fronte e taglio sono a zero e non c’è maschera, non richiedere il contesto 2D. Dopo il primo disegno conserva la pulizia originale. | Tre cancellazioni premature prima della correzione, zero dopo. Disegno e cancellazione finale presenti. Verificate le undici prove Button, inclusi i pixel durante pressione e rientro. |

### Fotogrammi

| Ghost in tenuta prima | Dopo |
| --- | --- |
| ![Testo scuro coperto dalla zona trasparente](audit-100/ghost-before.png) | ![Testo e freccia chiari durante la pressione](audit-100/ghost-after.png) |

| MultiSelect a 70 ms prima | Dopo |
| --- | --- |
| ![Le due etichette sono già schiacciate sul bordo](audit-100/tools-before.png) | ![Il contenuto attende la distensione della superficie](audit-100/tools-after-70.png) |

[Menu a 150 ms](audit-100/tools-after-150.png) · [Menu a 270 ms](audit-100/tools-after-270.png) · [Validazione sui due fondi](audit-100/validation.png) · [Fumo su chiaro](audit-100/smoke-Chiaro.png) · [Fumo su scuro](audit-100/smoke-Scuro.png)

[Link sui due fondi](audit-100/link-disabled.png) · [NavigationLink premuto prima](audit-100/nav-before.png) · [Dopo](audit-100/nav-after.png)

## Proporzioni conservate

Il confronto degli stili calcolati a 1440 × 940 sulla base iniziale mostra una scala già coerente. Le misure sono in px. Il primo numero dei caratteri indica il corpo, il secondo l’interlinea.

| Altezza e raggio | Button con testo, peso 600 | Valore di Select | Icona del campo | Centro dal bordo finale |
| --- | --- | --- | --- | --- |
| 32 e 8 | 12 / 16 | 16 / 24 | 16 | 16 |
| 40 e 12 | 14 / 20 | 16 / 24 | 20 | 20 |
| 48 e 12 | 16 / 24 | 16 / 24 | 24 | 24 |
| 56 e 16 | Nessuna taglia Button | 16 / 24 | 24 | 28 |

La colonna finale riporta l’allineamento dopo la correzione. Il valore del campo si legge sempre in Body M, anche quando il comando adiacente usa Label S. Textarea cresce da 70 a 94 e 118 mantenendo raggio 12 e passo 24. Per le superfici concentriche si sottrae la distanza tra i due profili. Sospesa passa da 16 a 8 con spazio 8. La maschera di Onda a filo eredita il raggio, quella interna sottrae il bordo. Ingrandire anche il contenuto o arrotondare gli angoli interni dei gruppi altererebbe le proporzioni approvate.

## Inventario ed eccezioni

Per ripetere una prova della colonna destra eseguire `node scripts/check-<nome>.mjs <percorso-playwright>` dopo entrambe le build. I nomi corrispondono agli script del repository.

| Scheda | Confronto e differenze conservate | Prove |
| --- | --- | --- |
| Button | Quattro superfici, geometria e icone della taglia. Onda, tenuta, rilascio, shaker e conferma con nome e spazio stabili. Loading e Confirmed appartengono al comando. | button, button-active, button-edge, button-hover, button-motion, button-return, button-shaker, button-smoke, button-surface, button-wave, button-links |
| Link | Ancora di contenuto. Scia sul testo, icona esterna e Visited nativo. Raggio M sul testo. Esempi chiaro e scuro in Movimento. | link, link-content, visited-links, scia, disabled-links |
| Text Input | Body M, Spacing 12, icone allineate e azioni native. Sola lettura selezionabile. Le taglie piccole mantengono l’altezza scelta. | text-input, text-input-autofill |
| Number Input | Editor della stessa famiglia. Contatore riserva 48 px ai passi. Al limite si blocca il solo comando escluso. Numero verticale e rimbalzo hanno durate distinte. | number-input |
| Textarea | Stessa superficie e gerarchia di testo. Crescita per righe, raggio L costante, contatore separato e scorrimento oltre il limite. | textarea, textarea-autofill |
| Select | Apertura dall’intera superficie. Sospesa con ombra High, esterno 16, spazio 8 e opzioni 8. La presa di Brace non sposta le righe. | select, select-pointer |
| Combobox | Campo scrivibile e suggerimento in linea. Stesso asse delle icone e stessa lista di Select. La ricerca conserva il focus. | combobox |
| MultiSelect | Stessa famiglia con conteggio e comandi di gruppo esterni alla lista. Anche durante l’inversione i filtri condividono il ritmo delle voci. | multiselect |
| Date Picker | Input e sola selezione confrontati. Calendario su entrambi i fondi con sei settimane e griglie stabili. | date-picker, date-selection |
| Time Picker | Trigger su chiaro e scuro. Il pannello conserva il proprio fondo chiaro. La decisione del calendario scuro riguarda solo Date Picker. | time-picker |
| Checkbox | Raggio dedicato 6, quadrato e trattino conservati. Riservato lo spazio dell’errore anche nelle righe strette. | checkbox |
| Radio Button | Stesse aree di Checkbox, cerchio Full e nucleo a metà diametro. Rimbalza solo la scelta entrante. | radio |
| Switch | Capsula Full. Anticipo 18° e scatto sincronizzato con il disco. Fuori corsa limitato dallo spazio interno. | switch |
| Slider | Traccia e valore simultanei. Solo il cursore si deforma durante il gesto. Mantenuti centri, tacche e limiti. | slider |
| RangeSlider | Stessa traccia e stessa risposta elastica, focus per estremo e presa unica anche in coincidenza. | range-slider |
| File Upload | Superficie, Deposito, Raccolta. Comando elastico, lista e griglia con raggi interni. Simulazione locale, nessuna trasmissione. | file-upload |
| Brace | Barra nativa 3–6 px, espansione verso l’interno e raccordo con i bordi. Trascinamento e ritorno senza spostare i contenuti. | brace, nebbia-brace |
| Cursor & Smoke Effect | Nove gesti ed SVG originali. Scene Chiaro e Scuro, fumo solo trascinando. Puntatore di sistema con tocco e riduzione. | cursor, cursor-frames, cursor-lens, cursor-previews, cursor-smoke, cursor-transition |
| NavigationLink | Percorsi e posizione corrente su menu chiaro con voce scura. Rispetto dell’indicatore e dell’assenza di Visited. Scia resta sulle due guide di sezione approvate. | navigation-link, navigation-states, component-ghost, scia-navigation, disabled-links |
| BackToTop | Riquadri chiaro e scuro indipendenti. Button in Studio e NavigationLink sulla home, bersaglio fermo e scorrimento interrompibile. | back-to-top, page-scroll |

La base iniziale non offriva una matrice scura completa di NavigationLink. Dopo l’integrazione si confrontano per ciascun fondo 5 configurazioni di Link e 10 di NavigationLink, ognuna disponibile e bloccata. Le coppie non introducono varianti. Impulso Soft, Scia e Nebbia si verificano anche in `#fondamenti/movimento`. Non sono conteggiati come altre schede.

## Risultati e riproduzione

- **PASS** `node scripts/contract-check.mjs web --preflight <messaggio>` e `pnpm studio:deploy` locale. Node 24.13.1 e pnpm 11.24.0. I sei gruppi riportano 4 + 39 + 5 + 7 + 4 + 4 test superati. Verificati 359 valori CSS, 22 stili tipografici e 36 derivati da 32 originali. Nessuna dipendenza aggiunta.
- **FAIL → PASS** `check-system-consistency`. Prima del codice 52 segnalazioni cumulative, incluse ripetizioni per tema, viewport e ripristino. Dopo le correzioni zero a 1440 × 940, 390 × 844 e 320 × 740. L’indice fornisce i percorsi e l’asserzione richiede 20 schede diverse. Verificati overflow orizzontale, spazi, colori, errori, fotogrammi e interruzioni.
- **FAIL → PASS** `check-motion-interruptions`. Il primo criterio temporale a 70 ms ha fallito prima dell’asserzione sul movimento. In una traccia lo scroll è arrivato dopo 64,5 ms. Il titolare ha autorizzato la sola sincronizzazione su `transitionrun`, registrata separatamente in `01831ec`. La prova sincronizzata ha fallito cinque casi prima della correzione, poi ha superato gli stessi casi al 50% senza cambio di soglia, viewport o stato finale. Il criterio originale a tempo fisso resta FAIL.
- **PASS** `geometry`, `component-pages` e `control-geometry`. Le 18 righe di misure della home prima e dopo sono identiche. SHA-256 locale di entrambi gli output `6C8ADDCA93DC5F6D3561AC294D7DB6C81F951BCE6B38B900C5F36A8BD59BC7B9`.
- **PASS** `disabled-colors` e `disabled-pointer`. Testo di campo bloccato 4,98 su chiaro e 5,09 su scuro. Opzioni 3,53 sul fondo e 4,56 rispetto alla voce disponibile. Per Switch minimi tra fondi 1,60 e 2,33. Tratto e cursori 5,09 e 4,81. Attenuazione selettiva e gesti esclusi confermati. La riconoscibilità di Ghost isolato e Radio su scuro resta da valutare con il titolare. Nessun segno aggiunto.
- **PASS** `disabled-links` dopo l’integrazione a 1440 × 960, 390 × 844 e 320 × 740. Minimo testo sul fondo 4,95. Tra inchiostri 3,25 su chiaro e 3,17 su scuro. Tra superfici piene 1,40. Solo per i tre Link terracotta su chiaro il titolare ha approvato 1,08 tra inchiostri. Entrambi i colori superano 4,5 sul fondo. Nessun cambiamento alle soglie generali. Verificati anche Tab, attivazione, clic centrale, tocco, ripristino della destinazione e colori forzati.
- **Esiti intermittenti**. Sulla base iniziale `component-ghost` ha rilevato opacità 0,98 anziché 1 dopo l’inversione. Dopo l’integrazione la riga 59 ha confrontato il fondo opaco con il riferimento ancora in transizione (0,992, 0,93, 0,95 e 0,886 in esecuzioni distinte). La prova originale è passata anche sulla base e, in isolamento, sulle build integrata e finale a tutte le larghezze. In una traccia diagnostica a freddo il puntatore è entrato a 384 ms e le tre transizioni hanno ricevuto l’istante di avvio a 693 ms. La pulizia del canvas vuoto era superflua, ma eliminarla non risolve questa variabilità. Durante le prove concorrenti `number-input` alla riga 109 ha rilevato solo il rimbalzo. In diagnostica entrambi gli eventi sono partiti nello stesso fotogramma, con durate 140 e 340 ms. La prova originale completa in sequenza è passata sui due fondi a tutte le larghezze. La causa delle intermittenze non è dimostrata. Nessun retry automatico e nessuna modifica alle prove esistenti. Resta aperta la stabilità del primo passaggio a freddo.
- **PASS** `pnpm controls:dom` sui nove indirizzi di sito e Studio, compresa l’esclusione di ruoli, annidamenti e stati incompatibili. Due avvii sono terminati prima delle sonde per porte occupate, 4293 per `check-controls-dom` e 4189 per `check-home-cursor`. Causa dell’occupazione non accertata. Entrambi superati sulle stesse porte con gli stessi script dopo la liberazione.
- **PASS** per le altre prove della matrice e per `impulso-soft`, `nebbia`, `nebbia-type`, `home-motion` e `home-cursor`. Complessivamente 61 script browser distinti eseguiti nelle diverse fasi, compreso il nuovo controllo delle ancore. Dopo l’ultimo intervento su Scia, Nebbia e testata sono state ripetute le prove interessate, oltre al controllo trasversale. Le verifiche a 568 × 320 riguardano MultiSelect e i picker. Colori forzati, focus, tastiera, trascinamento, cambi rapidi e inversioni sono esercitati secondo il perimetro di ciascuno script.

### Riproduzione delle prove negative

- Per ripetere il confronto iniziale, usare gli script della revisione `12f36f8` sulle build di `f90700c`. La prova supplementare dei due percorsi trasparenti richiede le pagine di `6f67d40`. Eseguire lo script finale `check-system-consistency` sulla build di `12f36f8` per osservare i quattro errori aggiuntivi.
- Per la misura di Onda, in Chrome 1440 × 960 aprire `#componenti/link`, attendere i font e osservare il contesto 2D di `.components-link canvas`. Contare le chiamate a `clearRect` prima e dopo il primo `putImageData`. Passare su Componenti per 1000 ms, spostarsi a (1, 1) e attendere 700 ms. Devono esserci zero cancellazioni prima del disegno, almeno un disegno e la cancellazione al rientro. Il numero di fotogrammi non è un criterio di accettazione.
- Per la prima prova della testata, il blocco che ascolta `transitionrun` era uno scroll a (0, 800) seguito da `page.waitForTimeout(70)`. Il resto della sequenza è invariato. Eseguire la versione sincronizzata per verificare l’interruzione senza dipendere dalla consegna dello scroll entro 70 ms.

**Limiti.** Il tocco è emulato in Chrome. NON VERIFICATI dispositivi fisici, tecnologie assistive reali, tastiere di sistema, Safari e Firefox. Il controllo dell’albero accessibile non dimostra l’annuncio vocale. Non è stato svolto un benchmark dei tempi di rendering su dispositivi a bassa potenza. Le verifiche di File Upload sono locali. Nessun cambiamento a dati, destinazioni, trasmissione o criteri di sicurezza. La validazione qui descritta è locale e non comprende il rilascio del sito principale.
