# Audit trasversale del Design System Loruni

29 dicembre 2026 · [Issue #100](https://github.com/Francescosommellaa/LoruniWeb/issues/100) · Base `f90700c` su `loruni-dev`. Fonti [DESIGN](../DESIGN.md), [MOTION](MOTION.md), [Studio](STUDIO.md) e [contratto dei controlli](CONTROLS-AUDIT.md).

Le 20 schede dell’indice sono state aperte in Chrome a 1440, 390 e 320 px. Per i 15 componenti con Disabled nella base `f90700c` il confronto usa la stessa configurazione iniziale nei quattro casi disponibili e bloccati, su chiaro e scuro. Per le altre schede valgono i contesti realmente esposti, compresi gli esempi di Movimento. Le misure usano la base di 16 px. Le immagini sono ritagli delle build locali a 1440 × 940.

Il titolare ha approvato in parallelo l’estensione di Disabled alle due famiglie di ancore. Il contratto e le prove specifiche appartengono alla [#101](https://github.com/Francescosommellaa/LoruniWeb/issues/101). Questo audit conserva la distinzione tra azione, riferimento e percorso. I dati della base iniziale non sostituiscono le verifiche di integrazione delle due modifiche.

## Cosa è cambiato

| Riscontro riprodotto | Correzione | Prova osservabile |
| --- | --- | --- |
| Su scuro Ghost e Outline passavano da inchiostro 250/250/250 a 29/29/33 sulla stessa superficie scura visibile dentro l’Onda. | Nel confronto Studio i due comandi disponibili conservano l’inchiostro chiaro. Riutilizzano Neutral 800 ed Earth 800. Nessun cambiamento alla funzione del canvas, al Disabled o al tema chiaro. | La freccia e la scritta restano distinguibili anche nella zona di pressione trasparente. Contrasto verificato su entrambi i colori del fronte. |
| Le icone iniziali assolute partivano a 12 px dal perimetro, quelle nel flusso a 13. Select lasciava sempre 13 px alla fine mentre il corrispondente comando di apertura variava con la taglia. | Un’unica scala in `Field.css`. Le decorazioni iniziano a bordo 1 + spazio 12 e precedono il testo di 8 px. Il centro del simbolo finale si allinea al centro del comando quadrato. | Distanze finali 8, 10, 12 e 16 px per Compact, Default, Touch e Large. Restano invariati altezza, raggio e area di presa. |
| Nella prova Guarnizioni, togliendo Menta e scegliendo Verifica, il pulsante scendeva di 40 px a 1440 e di 60 px a 390 e 320. | Checkbox e gruppo riservano il testo noto prima della validazione con lo stile di Field. L’errore di gruppo ha la stessa icona e tipografia di RadioGroup. | Scarto inferiore a 1 px durante errore e recupero sui due fondi. Nessun messaggio preventivo nell’albero accessibile. L’errore di gruppo resta distinto dal required della conferma. |
| A 100 ms i comandi di MultiSelect erano opachi al 100%, le opzioni al 12%. Il testo dei filtri appariva schiacciato. | Entrambe le barre di comandi partecipano alla comparsa e al rientro di Sospesa senza entrare nella listbox. | Opacità di barra e prima voce pari a 0,120 a 100 ms, 0,646 a 150 ms e 1 a 270 ms. |
| Per lo stesso spostamento orizzontale di 4 px l’indice usava 220 ms e le altre frecce 210 ms. | `--icon-motion` per comandi, ritorni, link dimostrativi e percorsi equivalenti. Tolta la regola di trasformazione indiscriminata sugli SVG di tutte le ancore. | 210 ms, `ease-in-out`. Frecce di ritorno a sinistra e di avanzamento a destra, senza traslare il testo. |
| Al cambio live di movimento rimanevano transizioni CSS in corso sui riempimenti elastici, sul cerchio di ritorno, sulla testata, sullo spessore di Scia e sul fronte di Nebbia. | Esclusione esplicita della transizione di base sugli elementi coinvolti. La regola animata si applica solo quando consentita. | A metà gesto il cambio chiude l’animazione. Il cerchio misura 48 px, la linea premuta 2 px, la selezione resta presente e la testata raggiunge il bordo. Nessun replay al ripristino. |

### Fotogrammi

| Ghost in tenuta prima | Dopo |
| --- | --- |
| ![Testo scuro coperto dalla zona trasparente](audit-100/ghost-before.png) | ![Testo e freccia chiari durante la pressione](audit-100/ghost-after.png) |

| MultiSelect a 70 ms prima | Dopo |
| --- | --- |
| ![Le due etichette sono già schiacciate sul bordo](audit-100/tools-before.png) | ![Il contenuto attende la distensione della superficie](audit-100/tools-after-70.png) |

[Menu a 150 ms](audit-100/tools-after-150.png) · [Menu a 270 ms](audit-100/tools-after-270.png) · [Validazione sui due fondi](audit-100/validation.png) · [Fumo su chiaro](audit-100/smoke-Chiaro.png) · [Fumo su scuro](audit-100/smoke-Scuro.png)

## Inventario ed eccezioni

Per ripetere una prova della colonna destra eseguire `node scripts/check-<nome>.mjs <percorso-playwright>` dopo entrambe le build. I nomi corrispondono agli script del repository.

| Scheda | Confronto e differenze conservate | Prove |
| --- | --- | --- |
| Button | Quattro superfici, geometria e icone della taglia. Onda, tenuta, rilascio, shaker e conferma con nome e spazio stabili. Loading e Confirmed appartengono al comando. | button, button-active, button-edge, button-hover, button-motion, button-return, button-shaker, button-smoke, button-surface, button-wave, button-links |
| Link | Ancora di contenuto. Scia sul testo, icona esterna e Visited nativo. Raggio M sul testo. Esempi chiaro e scuro in Movimento. | link, link-content, visited-links, scia |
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
| NavigationLink | Percorsi e posizione corrente su menu chiaro con voce scura. Rispetto dell’indicatore e dell’assenza di Visited. Scia resta sulle due guide di sezione approvate. | navigation-link, navigation-states, component-ghost, scia-navigation |
| BackToTop | Riquadri chiaro e scuro indipendenti. Button in Studio e NavigationLink sulla home, bersaglio fermo e scorrimento interrompibile. | back-to-top, page-scroll |

Le coppie tematiche non introducono varianti. Nella base iniziale NavigationLink non offre una matrice scura completa di tutte le superfici. Il controllo riguarda i menu effettivi e i percorsi disponibili. Impulso Soft, Scia e Nebbia si verificano anche in `#fondamenti/movimento`. Non sono conteggiati come altre schede.

## Risultati e riproduzione

- **PASS** `node scripts/contract-check.mjs web --preflight <messaggio>` e `pnpm studio:deploy` locale. Node 24.13.1 e pnpm 11.24.0. I sei gruppi riportano 4 + 39 + 5 + 7 + 4 + 4 test superati. Verificati 359 valori CSS, 22 stili tipografici e 36 derivati da 32 originali. Nessuna dipendenza aggiunta.
- **FAIL → PASS** `check-system-consistency`. Prima del codice 52 segnalazioni cumulative, incluse ripetizioni per tema, viewport e ripristino. Dopo le correzioni zero a 1440 × 940, 390 × 844 e 320 × 740. L’indice fornisce i percorsi e l’asserzione richiede 20 schede diverse. Verificati overflow orizzontale, spazi, colori, errori, fotogrammi e interruzioni.
- **FAIL → PASS** `check-motion-interruptions`. Il primo criterio temporale a 70 ms ha fallito prima dell’asserzione sul movimento. In una traccia lo scroll è arrivato dopo 64,5 ms. Il titolare ha autorizzato la sola sincronizzazione su `transitionrun`, registrata separatamente in `b3230c5`. La prova sincronizzata ha fallito cinque casi prima della correzione, poi ha superato gli stessi casi al 50% senza cambio di soglia, viewport o stato finale. Il criterio originale a tempo fisso resta FAIL.
- **PASS** `geometry`, `component-pages` e `control-geometry`. Le 18 righe di misure della home prima e dopo sono identiche. SHA-256 locale di entrambi gli output `6C8ADDCA93DC5F6D3561AC294D7DB6C81F951BCE6B38B900C5F36A8BD59BC7B9`.
- **PASS** `disabled-colors` e `disabled-pointer`. Testo di campo bloccato 4,98 su chiaro e 5,09 su scuro. Opzioni 3,53 sul fondo e 4,56 rispetto alla voce disponibile. Per Switch minimi tra fondi 1,60 e 2,33. Tratto e cursori 5,09 e 4,81. Attenuazione selettiva e gesti esclusi confermati. La riconoscibilità di Ghost isolato e Radio su scuro resta da valutare con il titolare. Nessun segno aggiunto.
- **Esiti intermittenti**. Sulla base iniziale `component-ghost` ha rilevato opacità 0,98 anziché 1 dopo l’inversione. Il comando invariato è passato anche sulla base e sulle due build corrette. Durante le prove concorrenti `number-input` alla riga 109 ha rilevato solo il rimbalzo. In diagnostica entrambi gli eventi sono partiti nello stesso fotogramma, con durate 140 e 340 ms. La prova originale completa in sequenza è passata sui due fondi a tutte le larghezze. La causa dei due episodi non è dimostrata. Nessun retry automatico e nessuna modifica alle prove esistenti.
- **PASS** `pnpm controls:dom` sui nove indirizzi di sito e Studio, compresa l’esclusione di ruoli, annidamenti e stati incompatibili. Una precedente invocazione di `check-controls-dom` è terminata prima della sonda perché la porta locale 4293 era occupata. Causa dell’occupazione non accertata. Stessa porta e stesso script dopo la liberazione.
- **PASS** per le altre prove della matrice e per `impulso-soft`, `nebbia`, `nebbia-type`, `home-motion` e `home-cursor`. Complessivamente 60 script browser distinti. Dopo l’ultimo intervento su Scia, Nebbia e testata sono state ripetute le prove interessate, oltre al controllo trasversale. Le verifiche a 568 × 320 riguardano MultiSelect e i picker. Colori forzati, focus, tastiera, trascinamento, cambi rapidi e inversioni sono esercitati secondo il perimetro di ciascuno script.

**Limiti.** Il tocco è emulato in Chrome. NON VERIFICATI dispositivi fisici, tecnologie assistive reali, tastiere di sistema, Safari e Firefox. Il controllo dell’albero accessibile non dimostra l’annuncio vocale. Non è stato svolto un benchmark dei tempi di rendering su dispositivi a bassa potenza. Le verifiche di File Upload sono locali. Nessun cambiamento a dati, destinazioni, trasmissione o criteri di sicurezza. La validazione qui descritta è locale e non comprende il rilascio del sito principale.
