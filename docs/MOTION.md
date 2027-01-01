# Ownership del movimento

## Tema dello Studio

29 dicembre 2026 · Dal selettore in alto si diffonde una passata di fumo con sfocatura in movimento. Accompagna la dissolvenza tra i fondi con una trama di fumo che si espande dal comando. Anima solo trasformazione, opacità e sfocatura, senza ridisegnare gradienti e maschere a ogni fotogramma. Mantieni fermi i controlli. Al cambio rapido prevale l’ultima scelta. In movimento ridotto e colori forzati interrompi subito l’effetto, senza riprenderlo al ripristino. Anche l’ingresso delle schede si esegue solo quando si apre la pagina.

## Motion System

1 gennaio 2027 · Regola permanente del titolare, [#347](https://github.com/Francescosommellaa/LoruniWeb/issues/347). Prima di aggiungere un movimento confronta origine, destinazione, bersaglio, interruzione e gesto di ritorno. Per comportamenti equivalenti, anche simulati, usa la stessa primitiva. Mantieni nei controlli le geometrie specifiche e gli eventi che ne esprimono la funzione. Una corrispondenza di durata da sola non basta per accorpare due effetti. Per cambiare in modo sostanziale un effetto approvato serve una decisione esplicita del titolare.

[Parametri CSS](../src/motion/tokens.css) e [condizioni JS](../src/motion/runtime.ts) definiscono tempi, curve e condizioni. In Fondamenti → Movimento i quattro esempi di riuso sono affiancati dai gesti di pressione e selezione, icone di comando, apertura e contenuto, messaggi, attesa e orientamento. Per ogni gesto usa la stessa demo e il codice dell’esempio in `ComponentGuide`. Il collegamento testuale apre la guida corrispondente. Mantieni locale la navigazione simulata dentro le demo. Includi `scripts/check-motion-catalog.mjs` nelle verifiche. Verifica riuso e differenze deliberate a ogni audit.

| Gesto | Riuso e differenze deliberate |
| --- | --- |
| Esplorazione | `Exploration` muove un fondo dietro le righe. Select, Combobox, MultiSelect e NestedSelect con Filtri mantengono le scelte visibili, la tastiera e le esclusioni. Menu verticale, Fondamenti compatti e Studio/Sito web mantengono i link. In 400 ms il fondo parte dalla scelta e vi rientra. Senza scelta visibile nella lista scorrevole sfuma in 145 ms. La linea orizzontale usa la stessa corsa, misura le colonne e conserva l’ingresso di 180 ms. |
| Selezione | La maschera scorre con le scritte ferme. Il menu aperto di navigazione può invertire la selezione. Select la conclude durante la chiusura. |
| Pannelli | `motion-panel` entra in 270 ms e rientra in 180 ms. Modal e conferma distruttiva salgono, Toast parte dal margine, Tooltip dal controllo e Foglio dal bordo senza dissolvenza. Sospesa conserva l’origine sul pulsante e i 270 ms in chiusura delle liste Select. Collapse usa l’altezza intrinseca e lo stesso ingresso del contenuto. |
| Ingresso | `motion-scale` porta il simbolo dal 91% al 100% in 210 ms in Error e Icon Circle. Empty State e i filtri salgono di Spacing 4 in 210 ms. Solo i filtri aggiungono la dissolvenza da 145 ms. Per l’ingresso di pagina usa Spacing 8 e opacità iniziale 80%. Ricerca scende da 0%, Slider mantiene l’asse fermo e le informative conservano il testo opaco. |
| Avanzamento | In 320 ms Scia, Misura e Progress Bar seguono il tracciato proprio di ciascun controllo. Per il cambio di spessore o tinta usa 170 ms. |
| Direzione | Le frecce orizzontali di Button, Link negli esempi e NavigationLink usano Spacing 4 in 210 ms. Mantieni i rispettivi gesti di pressione e focus. Le icone fisse, le diagonali e i passi dello Scroller restano distinti. |
| Interruzione | Banner, Toast e Action Button aspettano la fine o la cancellazione della dissolvenza. Status Dot e Skeleton ripetono solo il ciclo nato al montaggio. Il ripristino del movimento non riavvia i cicli interrotti. |

### Primitive riutilizzabili

1 gennaio 2027 · [#357](https://github.com/Francescosommellaa/LoruniWeb/issues/357). In ogni famiglia di Movimento scegli un gesto. La demo conserva il componente reale. **Riusa il movimento** mostra la chiamata alla primitiva, gli stati che la comandano e un esempio da copiare sotto `src/`. Le ricette di pagina coprono anche effetti privi di un comando dedicato. Una primitiva può servire più gesti e più componenti.

| Funzione | Punti di ingresso in [src/motion](../src/motion/) | Responsabilità del chiamante |
| --- | --- | --- |
| Pressione, selezione, numero | `Wave`, `useWave`, `choicePress`, `rebound`, `snapSwitch`, `stepNumber` | Stato, valore, bersaglio e direzione. Usa Button e NavigationLink per le superfici interattive. |
| Comandi, simboli, tinte | `MotionGlyph`, `Eye`, `Cross`, `motion-swap`, `motion-palette`, `motion-surface`, `motion-crossfade` | Stato accessibile, simbolo visibile e colori della variante. |
| Menu e pannelli | `Exploration`, `useSectionLine`, `useChevron`, `Reveal`, `motion-panel`, `motion-dismiss` | Elemento selezionato, apertura, posizione, focus e momento dello smontaggio. |
| Stato e attesa | `motion-rise`, `motion-scale`, `motion-progress`, `Pulse`, `Shimmer`, `motion-shake` | Percorso, intensità, visibilità, attivazione e identità del ciclo. |
| Pagina e contenuti | `useTargetLine`, `useSceneEntrance`, `usePageScroll`, `scrollToStep`, `horizontalWheel`, `useThemeTransition`, `Cover`, `ImpulsoSoft`, `Nebbia`, `animateCursor`, `SmokeEffect` | Un solo gestore per superficie, destinazione e pulizia al cambio di pagina. |

Per aggiungere un uso, importa la primitiva nel controllo e associa l’esempio compilabile in [Bindings](../studio/motion/Bindings.tsx) alla [ricetta](../studio/motion/recipes.ts). Tieni le dimensioni, la semantica e i colori finali nel controllo. Per la verifica esegui i [controlli di audit](DESIGN-SYSTEM-AUDIT.md).

## Famiglie di movimento

29 dicembre 2026 · I riferimenti descrivono i gesti già presenti nel Design System. Si applicano alla proprietà animata. Nello stesso Button convivono l’Onda organica, la direzione dell’icona e il focus funzionale. L’attivazione resta immediata. Non attendere l’ultimo fotogramma per aggiornare il valore, seguire un indirizzo o escludere un comando.

| Famiglia | Gesto e riferimento | Ritorno e interruzione |
| --- | --- | --- |
| Organica | Onda dal centro, fronte in 560 ms e rientro in 320 ms con `ease-in-out`. In tenuta il taglio si ferma al 60% della larghezza. SmokeEffect lascia una traccia di 850 ms solo durante il trascinamento. Nebbia segue l’estremo mobile della selezione. | Riparti dal fronte visibile. Al rilascio il fumo già emesso si dissipa e il margine di Nebbia sfuma in 180 ms. La selezione rimane nitida. |
| Elastica | `src/motion/choices.css` fissa la pressione al 91% in 90 ms e l’assestamento in 340 ms, con minimo 76% al 20% e picco 111% al 58%. | Comprimi solo l’indicatore attivo. Lascia fermi etichetta e bersaglio. Radio contrae il nucleo uscente. Switch limita il superamento entro il bordo. I valori degli slider seguono la presa senza interpolazione. |
| Spaziale | Le frecce orizzontali equivalenti di comandi, link dimostrativi, ritorni e indici usano Spacing 4 e `--icon-motion` (210 ms, `ease-in-out`). Sospesa si apre in 270 ms. Il rientro dura 270 ms nella famiglia Select, 180 ms negli altri pannelli. BackToTop raccoglie la linea in 360 ms. | La direzione dipende dal percorso. L’icona torna una sola volta e il testo resta fermo. Inverti dal punto visibile. Conserva il movimento diagonale delle copertine e i gesti specifici della home. |
| Funzionale | Impulso Soft mostra subito il contorno e dissolve l’impulso in 220 ms. Scia accompagna il testo in 320 ms, il suo spessore cambia in 170 ms. Brace espande la presa in 210 ms. Cursor mantiene immediati il centro e il gesto. | Lascia al browser focus, selezione, posizione del puntatore e scorrimento. Al cambio di stato conserva il segno necessario alla lettura. Un’interruzione non deve accodare un secondo gesto. |

Con movimento ridotto applica lo stato finale anche alle transizioni già avviate. Dichiarare `transition: none` alla base evita che la proprietà predefinita `all` conservi una transizione in corso. Controlla separatamente pseudo-elementi, riempimenti, segni e icone. Al ripristino nessun replay. Per la prova su entrambi i fondi vedi [audit trasversale](DESIGN-SYSTEM-AUDIT.md).

## Tooltip

29 dicembre 2026 · Al passaggio attendi 150 ms, oppure usa `delay={0}` per un riscontro immediato. Focus da tastiera e tocco aprono subito. La superficie si allontana dal comando di Spacing 4 in 270 ms e torna verso lo stesso bordo in 180 ms con dissolvenza. Il CSS governa opacità e trasformazione, anche in inversione. La posizione segue il controllo senza interpolare lo scorrimento. Con movimento ridotto o colori forzati passa allo stato finale senza replay.

Nello Studio il suggerimento segue il nome dell’icona anche quando cambia durante l’azione. Ricalcola lo spazio per il nuovo testo senza riavviare l’ingresso. Durante la navigazione con Tab un puntatore fermo conserva il suggerimento del comando a fuoco. Alla chiusura di un pannello il ritorno del focus al comando di apertura lascia chiuso il suggerimento.

## Toast

31 dicembre 2026 · In 270 ms la nuova carta sale dal margine inferiore e appare in dissolvenza. Le precedenti risalgono insieme e si restringono leggermente, lasciando scoperti testo, azione e chiusura. Alla chiusura la carta scelta sfuma verso il margine e le altre ne occupano lo spazio in 180 ms. Il CSS riparte dal fotogramma visibile anche con azioni ravvicinate. Con movimento ridotto o colori forzati applica subito lo stato finale senza replay. Mantieni i gesti propri di Link, Button e Action Button. Nessun limite al tempo di lettura.

## Error

29 dicembre 2026 · Il testo è leggibile da subito. All’ingresso solo il simbolo di Error si assesta dal 91% in 210 ms con `ease-in-out`. Movimento ridotto e colori forzati lo fermano alla misura finale, senza replay. Riprova usa l’Onda e lo shaker di Button. Il collegamento usa Scia. Il riferimento segue apertura, inversione e chiusura di Collapse Small.

Nella variante Card di Error il simbolo esegue lo stesso gesto. Titolo e descrizione restano fermi, senza ritardi. La superficie non reagisce al puntatore. Il Button facoltativo conserva l’Onda, il focus e lo shaker durante la riprova.

## Continuità delle interazioni

Indicazioni del titolare del 26 dicembre 2026 per LoruniWeb. Durante la progettazione identifica l’origine del gesto, l’elemento che si muove e il punto di arrivo. Verifica anche il percorso inverso e le interruzioni. Le durate citate sono quelle dello Studio e si possono calibrare sul contesto.

- **Navigazione.** Una sola linea segue la sezione attiva. Parte dalla posizione visibile anche se l’utente cambia direzione e si adatta alla larghezza della nuova voce. Anima la scelta dell’utente. Quando il font arriva in ritardo o la finestra cambia dimensione, allinea subito la linea al testo senza avviare un secondo spostamento. Verifica primo clic a freddo, cambi rapidi e cronologia.
- **Menu.** La superficie nasce dal bordo del pulsante, inizialmente con la sua larghezza. Si espande verso lo spazio disponibile e si ritrae nello stesso punto. Prova sia il primo fotogramma sia la posizione finale, su desktop e mobile. Mantieni leggibili le voci e verifica Tab, Esc e tocco esterno.
- **Anteprime.** Mantieni una parentela fra ritmo, accelerazione e sfocatura. Scegli il gesto in base a ciò che ogni immagine racconta. Lascia ferme le etichette, conserva il marchio integro e verifica che al termine ogni elemento coincida con la posizione a riposo. Il tocco apre la destinazione al primo gesto.
- **Ritmo e sovrapposizioni.** Nello Studio usa `ease-in-out` per accelerare e rallentare gradualmente. Per elementi sovrapposti con arrivo sfalsato, mantieni stabile l’ordine dei livelli. Controlla gli incroci appena prima e dopo la fine del movimento di ogni elemento, quando trasformazioni e filtri smettono di applicarsi.
- **Cambio pagina.** Mostra subito il contenuto e accompagna l’ingresso con uno spostamento breve (210 ms nello Studio). Anticipa al passaggio e al focus solo le risorse interne mancanti, senza duplicare richieste o contattare il sito esterno. Controlla la rete prima e dopo l’attivazione.
- **Movimento ridotto.** Mantieni il risultato finale e il focus anche al cambio di preferenza durante l’effetto. Verifica che la pagina rimanga utilizzabile senza animazioni.

### Select Sospesa

31 dicembre 2026 · #308. Al primo passaggio o spostamento da tastiera, fai partire il fondo tenue dalla scelta visibile più vicina e portalo sulla voce esplorata in 400 ms. Conserva il fondo invertito della scelta. Se manca una scelta visibile, fai comparire il fondo tenue direttamente sulla voce in 145 ms. Con movimento ridotto o colori forzati posizionalo subito.

31 dicembre 2026 · #321. In tutte le liste della famiglia Select, quando il mouse lascia le voci disponibili, fai tornare il fondo tenue sotto la scelta visibile più vicina in 400 ms. Se manca una scelta visibile, dissolvilo in 145 ms. Nascondilo alla fine del movimento. Se il puntatore rientra o cambia direzione prima dell’arrivo, riparti dalla posizione e dall’opacità raggiunte. Intestazioni e voci disabilitate restano prive di hover anche quando il fondo le attraversa. Mantieni fermi il contenuto e la scelta confermata. La chiusura del menu interrompe l’esplorazione. Con movimento ridotto o colori forzati togli subito il fondo tenue e non ripetere il gesto al ripristino.

31 dicembre 2026 · #308. Alla conferma aggiorna subito il valore, restituisci il focus ed escludi il menu dall’interazione. In Select, Combobox e NestedSelect, Filtri inclusi, quando entrambe le scelte sono visibili nello stesso elenco fai scorrere il fondo invertito dalla precedente alla nuova in 400 ms con `ease-in-out`. Come in NavigationLink, ritaglia insieme fondo e testo a contrasto invertito. Lascia ferme le etichette. Avvia il rientro di 270 ms negli ultimi 80 ms dello spostamento. Alla prima scelta, con una sola delle due voci visibile, con Esc o clic esterno avvia subito il rientro. In MultiSelect conserva i fondi indipendenti e applica i 270 ms solo alla chiusura del pannello. Togli il testo in 145 ms durante il rientro. Una riapertura interrompe subito l’uscita e mostra la scelta confermata. Con movimento ridotto o colori forzati evita il trasferimento e ogni attesa aggiunta. Gli altri pannelli conservano i tempi propri.

30 dicembre 2026 · #305 precisa #299. Come nel menu verticale di NavigationLink il fondo a contrasto invertito resta sulla scelta confermata. Solo clic, tocco o conferma da tastiera cambiano la scelta. Mantieni la stessa distinzione in Studio/Sito web. Per Select, Combobox, MultiSelect e i due livelli di NestedSelect, compresi i Filtri, usa lo stesso movimento del menu verticale di NavigationLink. Il fondo tenue di esplorazione scorre dietro la scelta e compare sulle altre voci. Passa alla successiva in 400 ms con `ease-in-out` e riparti dalla posizione visibile se il gesto cambia direzione. Tieni fermi testo e icone. Segui il mouse o le frecce senza confermare il valore. Lascia liberi intestazioni e Disabled. All’uscita del mouse togli solo il fondo di esplorazione. Mantieni lo scorrimento nativo e conferma subito, anche durante il gesto. Al cambio di livello evita attraversamenti fra liste diverse. Con movimento ridotto o colori forzati interrompi subito lo scorrimento del fondo e non ripeterlo al ripristino.

31 dicembre 2026 · #319 aggiorna #305 e #308 nella sola MultiSelect, anche nei Filtri. Conferma subito e mantieni l’ordine delle righe. In 210 ms con `ease-in-out` fai scorrere brevemente il fondo leggero e uniscilo alle scelte adiacenti. Il + ruota di 45° intorno al centro e diventa ×. Alla rimozione separa le superfici e ripristina gli angoli esposti. Inverti dal punto visibile. Il passaggio scurisce leggermente la scelta e non cambia lo stato. Conserva il movimento del fondo di esplorazione sulle altre voci. Con movimento ridotto o colori forzati applica subito il risultato senza replay.

Le opzioni, le didascalie, i contenuti dei picker e le barre dei comandi di MultiSelect seguono lo stesso ingresso di 145 ms dopo 65 ms. Nei picker l’uscita resta di 85 ms. La superficie e la freccia restano indipendenti. Il chevron ruota in 170 ms. Mantieni i comandi fuori dalla listbox e verifica anche la chiusura prima che il testo sia del tutto opaco.

Dal 28 dicembre 2026 Select e Studio/Sito web usano la stessa superficie in `src/styles/floating-menu.css`. Conservare i tempi di apertura, comparsa delle voci e rotazione del chevron. Misurare il menu ancora inattivo prima del primo fotogramma. Quando si apre verso l’alto invertire l’origine verticale. Quando è più largo del controllo allineare entrambi i bordi al campo all’inizio e alla fine del gesto. Una riapertura durante il rientro riparte dallo stato visibile. La chiusura esclude subito le voci dall’interazione. Verificare anche la riduzione del movimento a menu aperto.

### Filtri

29 dicembre 2026 · L’icona di «Aggiungi filtro» identifica il comando e resta ferma durante l’Onda. La navigazione da tastiera mostra Impulso Soft. Un clic o un tocco toglie il segno e conserva la possibilità di scrivere. Per più valori, MultiSelect condivide la superficie e il ritorno di Filtri. Aggiorna i fondi delle scelte e il contatore a ogni scelta senza riaprire il pannello.

29 dicembre 2026 · [Filters](../src/components/Filters.tsx) usa Sospesa per aprire e ritirare il pannello, anche verso l’alto. I due livelli condividono superficie e campo. Per accogliere il ritorno, il campo lascia spazio alla freccia in 170 ms e ripercorre lo stesso tratto al rientro. Le voci entrano da Spacing 4 nella direzione del percorso. La conferma è immediata. Il nuovo filtro sale di Spacing 4 in 210 ms con dissolvenza di 145 ms. Alla rimozione il focus passa subito ad Aggiungi filtro. Con movimento ridotto interrompi le transizioni in corso senza ripeterle al ripristino.

### Fieldset

29 dicembre 2026 · Nel gruppo disabilitato anche i Link, i NavigationLink e i Button interni interrompono Scia, Onda e movimento delle icone come con disabled esplicito. Mantieni a riposo la sottolineatura permanente. Lascia i controlli disponibili fuori dal gruppo invariati.

29 dicembre 2026 · La superficie resta ferma. Checkbox gestisce la risposta elastica e Button l’Onda e la conferma. Comunica subito errore e avviso. Il template di Button gestisce ingresso e apertura del codice. Conserva valori e stato dei pannelli durante il cambio di tema e interrompi il movimento alla richiesta di riduzione.

### Feedback

29 dicembre 2026 · Il fumetto di Feedback indica un commento. Tienilo fermo prima e dopo l’etichetta, anche al passaggio, alla pressione e al rilascio. Conserva l’Onda del pulsante e lo spostamento delle frecce direzionali di Button.

29 dicembre 2026 · Il pannello di Feedback riusa Sospesa, con l’origine sul bordo del pulsante e i campi che compaiono dopo la superficie. Inverti il gesto dalla posizione visibile. Esc chiude un livello alla volta, prima Select e poi il pannello. Il giudizio applica il rimbalzo di Elastica alla sola espressione scelta, lasciando fermi il bersaglio e la domanda. In movimento ridotto conserva il segno di selezione senza rimbalzo né riapertura animata.

### Collapse

29 dicembre 2026 · [Reveal](../src/motion/disclosure.css) segue Select Sospesa nel flusso della pagina. La riga della griglia passa da 0fr a 1fr in 270 ms e rientra in 180 ms. Il contenuto compare in 145 ms dopo 65 ms e scompare in 85 ms. La classe condivisa `floating-chevron` ruota la freccia in 170 ms a partire dallo stesso cambio di stato. Tutti i passaggi usano `ease-in-out`.

La griglia segue l’altezza intrinseca anche se cambia una sezione interna. Durante il gesto limita il disegno al pannello, poi libera il contorno dei controlli. Inverti dal fotogramma corrente. La chiusura rende subito inerte il contenuto. Con movimento ridotto applica lo stato finale anche a metà transizione, senza replay al ripristino.

29 dicembre 2026 · #141. Medium indica destra da chiuso e basso da aperto. Small conserva basso e alto. Come in Switch, al passaggio del mouse il chevron anticipa il gesto di 18° verso la prossima posizione in 140 ms con `ease-in-out`. In uscita e in pressione annulla l’anticipo. Mantieni fermi titolo, icona iniziale e centro della freccia. Nessun anticipo su touch, con movimento ridotto o se disabilitato.

### Mostra altro

29 dicembre 2026 · [ShowMore](../src/components/ShowMore.tsx) riusa il pannello e il gesto di [Collapse](#collapse). La continuazione si apre sopra il comando, che scende con il testo e risale alla chiusura. Il chevron passa da basso ad alto e viceversa. Mantieni l’anticipo solo sul mouse, l’inversione dal fotogramma corrente e il risultato immediato con movimento ridotto. Nessuna onda di riempimento.

### Impulso Soft

29 dicembre 2026 · In tutti i campi distingui il gesto che porta il focus. Clic e tocco, anche sull’etichetta, mantengono la scrittura, il cursore e il bordo neutro o di stato senza impulso. Tab e Maiusc + Tab rendono visibile il contorno. Non avviare un impulso quando si scrive dopo il clic. In colori forzati conserva Highlight per entrambe le modalità.

Al focus visibile mostra subito il contorno neutro di 2 px con 2 px di distanza. Contorno e impulso seguono la superficie locale, Neutral 950 su chiaro o Neutral 50 su scuro. Un unico impulso leggero e sfumato si espande verso l’esterno e si dissolve in 220 ms. Alla fine rimane il contorno nitido. Non muovere o scalare il controllo e preserva le sue ombre, i gesti e le animazioni. I campioni statici mostrano il risultato finale.

Nel campo della ricerca integrata dello Studio e sui titoli di sezione evita di avviare un impulso. Al ritorno con Tab o frecce cambia subito il colore del separatore della ricerca, senza spostare i risultati. Al cambio di focus interrompi il vecchio impulso. Se il controllo diventa Disabled durante il gesto, interrompi anche impulso, pressione e rimbalzo. Un comando aria-disabled ancora raggiungibile da tastiera mantiene il contorno visibile senza impulso. Se si attiva la riduzione del movimento o la modalità a colori forzati, annulla subito l’impulso. In colori forzati usa il contorno di sistema Highlight. Al ripristino delle preferenze attendi un nuovo focus. Mantieni la selezione nativa del testo nei campi.

### Label

29 dicembre 2026 · L’etichetta resta ferma. Il browser porta il focus sul controllo associato. Da tastiera Impulso Soft ne evidenzia il contorno. Il testo isolato e i campi disabilitati non avviano l’impulso. In movimento ridotto o colori forzati conserva il contorno e interrompi l’effetto senza ripeterlo al ripristino.

### Input

29 dicembre 2026 · Da tastiera Impulso Soft segue il campo nativo intero. Nel campo diviso il focus segue la parte attiva. Il selettore conserva menu, inversione e movimento ridotto di Combobox e la chevron di Action Button. Il cambio di valore mantiene ferma la divisione. Prefisso e suffisso fissi restano fermi anche durante la selezione e la cancellazione. Esc e la croce svuotano subito la ricerca. Per croce e occhio usa i gesti e le interruzioni di Action Button. Mantieni il risultato e il focus al cambio della preferenza di movimento.

### Number Input

28 dicembre 2026 · Usa Impulso Soft sull’elemento nativo. Al passaggio evidenzia il singolo comando. In pressione comprimi il suo contenuto al 91% e riusa l’assestamento elastico al rilascio. Una pressione prolungata produce un solo gesto. Accompagna il nuovo numero con un breve spostamento verticale nella direzione del passo, senza dissolvenze o ritardi. Durante la digitazione mantieni ferma la riga. Con movimento ridotto interrompi subito gli effetti e non riprenderli al ritorno.

### Checkbox Elastica

29 dicembre 2026 · Per Checkbox e Radio Button usa gli eventi di pressione e rilascio del puntatore o della barra spaziatrice. Su touch lo stato nativo di pressione può restare attivo dopo il rilascio. Il rimbalzo appartiene a un solo gesto. Se la preferenza di movimento lo annulla, solo una nuova azione può avviarne un altro, anche se la preferenza cambia due volte nello stesso fotogramma.

28 dicembre 2026 · L’etichetta e l’area di attivazione restano ferme. Durante la pressione il quadrato si comprime al 91%. Al cambio visibile in entrambe le direzioni riparte dalla scala corrente, raggiunge il 76%, supera la misura al 111% e si assesta al 100% in 340 ms. La spunta e il trattino compaiono dentro il quadrato. Una nuova pressione interrompe il rimbalzo. Impulso Soft rimane sull’input nativo. Nessun rimbalzo al montaggio o al ripristino delle preferenze. Con movimento ridotto mostra subito il risultato.

### Radio Button Nucleo Elastico

28 dicembre 2026 · Il cerchio usa la stessa pressione e lo stesso rimbalzo della [Checkbox](#checkbox-elastica). Solo la nuova scelta rimbalza. Mentre il nucleo precedente si contrae, il nuovo si espande elasticamente fino a metà diametro. Un cambio rapido interrompe il rimbalzo uscente e inverte la transizione dei nuclei dal valore visibile. Etichette, righe e descrizioni rimangono ferme. Nessun rimbalzo su montaggio, riconferma, disabilitazione o ripristino del movimento.

### Choicebox

29 dicembre 2026 · La scheda rimane ferma. La pressione in qualunque punto raggiunge l’indicatore ufficiale di Checkbox o Radio Button, con lo stesso rimbalzo e Impulso Soft sull’input. Fondo e bordo seguono il gesto in 140 ms con `ease-in-out` e si invertono dal colore visibile. Nessun movimento sulle scelte disabilitate. Con movimento ridotto mostra subito il risultato e annulla anche le transizioni in corso, senza ripeterle al ripristino.

### Switch Scatto

28 dicembre 2026 · La capsula resta ferma. In pressione solo il cursore si comprime al 91% e al rilascio rimbalza come nello Slider Superficie. Una nuova pressione interrompe il rimbalzo. In hover il tratto ruota attorno al proprio centro in 140 ms con ease-in-out, da 0° a 18° in Off e da 90° a 72° in On. Il centro del tratto e il cursore restano fermi su entrambi gli assi. In uscita o alla pressione il tratto recupera l’orientamento di riposo.

La corsa orizzontale e il quarto di giro seguono un unico avanzamento. In 340 ms raggiungono il picco al 58% del tempo e rientrano insieme con ease-in-out. Al picco il cursore si espande al 111%. Limita la corsa oltre il punto di arrivo allo spazio rimasto tra il cerchio ingrandito e il bordo interno della capsula. Alla rapida inversione riparti dalla posizione visibile e proporziona il superamento alla corsa rimasta. Etichetta e descrizione restano ferme. Con movimento ridotto mostra subito posizione e orientamento finali anche cambiando preferenza durante lo scatto. Nessun replay al ripristino.

29 dicembre 2026 · Nello Switch a tre scelte usa lo stesso Scatto su tre centri equidistanti. Le opzioni bloccate non reagiscono a passaggio e pressione. Il cursore può attraversarle per raggiungere una scelta disponibile. Il disco percorre uno o due intervalli in 340 ms. Al passaggio l’icona anticipa di 18° e torna diritta in pressione e in uscita. Solo il disco si comprime e rimbalza. Anche se il fondo non cambia, sposta il disco sulla nuova scelta. Nella testata avvia il fumo solo se cambia il colore effettivo.

### Slider Superficie

1 gennaio 2027 · #334. Dentro Cursor, durante la sola pressione primaria del mouse, il centro visibile del puntatore coincide con quello della presa attiva. Nascondi il puntatore libero finché c’è presa, anche se il mouse esce verticalmente dalla traccia. Il punto segue il valore effettivo, inclusi passi, limiti e inversioni. Nessun blocco del mouse di sistema. Rilascia su fine, annullamento, perdita della cattura o della finestra, disabilitazione e disattivazione di Cursor. Non modificare la presa da tastiera o touch.

29 dicembre 2026 · Al ripristino del modulo riallinea subito il cursore, il riempimento, il valore visibile e quello annunciato. Verifica il valore nativo prima del fotogramma successivo. Se il modulo annulla il ripristino, conserva il valore corrente.

28 dicembre 2026 · Al passaggio schiarisci lievemente il riempimento. Comprimi il cursore al 91% in pressione, allargalo durante il trascinamento e riusa il rimbalzo della Checkbox al rilascio. Una nuova pressione interrompe l’assestamento. Posizione, lunghezza del riempimento e valore cambiano insieme senza transizioni, anche invertendo direzione. Impulso Soft resta sul controllo nativo. Con movimento ridotto annulla la deformazione e il rimbalzo senza ripeterli al ripristino.

Nel RangeSlider solo il cursore afferrato si comprime, si deforma e rimbalza. Impulso Soft segue il singolo estremo. Mantieni fermo il secondo valore durante una corsa e nel ritorno. Quando i due coincidono, la direzione del nuovo gesto sceglie quale separare. Con Disabled entrambi restano fermi.

### Banner Immersiva

31 dicembre 2026 · #325 e #329. In entrambi i temi il fondo resta fermo e uniforme, senza luce al passaggio del puntatore. Solo i comandi disponibili rispondono al gesto. Tutti e sei gli esempi dello Studio usano Cursor, inclusi testo, collegamento e stato Disabled. Dal 1 gennaio 2027 (#339) includi anche documentazione e codice e conserva i fallback nativi. Per ingresso e uscita usa 210 ms con `ease-in-out`. La chiusura esclude subito i controlli, dissolve il contenuto e libera lo spazio senza deformarlo. Una riapertura inverte il gesto in corso. In movimento ridotto applica subito la visibilità finale, anche durante il gesto.

### Badge

29 dicembre 2026 · Al cambio di variante aggiorna subito il testo. Interpola le due tinte per 180 ms con `ease-in-out` come in NavigationLink, anche in direzione inversa. Un cambio rapido riparte dal colore visibile. Tema e intensità scambiano insieme testo e fondo per conservare il contrasto. Nessun movimento al passaggio sull’etichetta. Movimento ridotto e colori forzati chiudono subito la transizione senza ripeterla al ripristino.

### Icon Circle

30 dicembre 2026 · Il cerchio resta fermo se illustra un testo. Per uno stato che compare, `enter` riprende la scala di Error dal 91% al 100% in 210 ms con `ease-in-out`. Cambia subito simbolo, tinta e nome. In Feedback il contorno compare e rientra in 140 ms al passaggio sulle scelte libere. Lascia pressione e rimbalzo a Elastica. Al cambio rapido interrompi il gesto precedente e anima solo il giudizio scelto. Con movimento ridotto o colori forzati mostra lo stato finale senza replay.

30 dicembre 2026 · Dopo Riprova, la conferma entra con la stessa scala dell’avviso. In Toast il disco segue il pannello e in Empty State segue il testo. In Deposito affida il gesto a Elastica e conserva lo spazio durante il controllo della firma. In Raccolta sostituisci il segnaposto con l’anteprima del campione approvato senza spostare il nome del file.

### Status Dot

29 dicembre 2026 · Su richiesta del titolare, tutti e sei gli stati di Status Dot pulsano per tutta la loro durata. Ogni 1120 ms (due tempi di Onda) un alone si espande e si dissolve con `ease-in-out`. Il nucleo e il testo restano fermi. Eliminato conserva il centro vuoto e lo stesso diametro esterno dell’impulso. Al cambio di stato l’alone precedente scompare e parte un solo impulso del nuovo colore. Movimento ridotto e colori forzati fermano l’effetto senza riavviarlo al ripristino.

### Avatar

29 dicembre 2026 · [Avatar](../src/motion/interaction.css) incrocia le opacità di foto e iniziali in 210 ms con `ease-in-out` dopo il caricamento. Alla rimozione della foto torna alle iniziali con lo stesso ritmo. Inverti dal punto visibile solo per la stessa persona. Lascia fermi cerchio e nome. Con movimento ridotto o colori forzati applica subito lo stato finale senza replay.

### Video

29 dicembre 2026 · [Video](../src/components/Video.tsx) parte su richiesta. Il pulsante mantiene posizione e focus mentre il simbolo cambia con dissolvenza di 180 ms e scala dal 91% in 210 ms. L’inversione riparte dal punto visibile. Slider segue il tempo del filmato e la presa senza interpolazione. Con movimento ridotto o colori forzati interrompi riproduzione, transizioni e loop. Consenti la visione singola su richiesta. Il ritorno alla preferenza iniziale non avvia il filmato.

### Empty State

29 dicembre 2026 · Quando compare il messaggio, icona e testo percorrono Spacing 4 verso l’alto in 210 ms con `ease-in-out`. Il contenuto si legge subito. I controlli restano fermi e conservano Onda, Scia, Scatto e Impulso Soft. Sostituisci subito il messaggio con i dati disponibili, anche durante l’ingresso. Movimento ridotto e colori forzati interrompono il gesto senza riprenderlo.

### Skeleton

29 dicembre 2026 · Il titolare ha scelto vortici morbidi come nella scia del cursore. Due filamenti si piegano attorno a correnti di verso opposto, si separano e si ricongiungono. Usa il tempo trascorso dall’inizio dell’attesa per far evolvere le curve senza ripetere il disegno ogni 3700 ms. Il contenuto sostituisce subito il fumo anche a metà gesto. Con `animated={false}`, movimento ridotto o colori forzati resta la sagoma ferma. Dopo un’interruzione attendi un nuovo caricamento prima di ripartire. Verifica i fotogrammi a parità di fase fino a un minuto con `scripts/check-skeleton-vortices.mjs` e l’arresto con `scripts/check-skeleton-smoke.mjs`.

Mantieni la leggerezza approvata per il fumo di #181. Usa il colore semitrasparente del bordo dei Materiali solo lungo le scie, senza scurire o schiarire tutta la sagoma. Conserva la densità originale del cambio tema.

### Destructive Confirmation Input

29 dicembre 2026 · Mantieni il focus di Input con Impulso Soft e la selezione con Nebbia. Il confronto aggiorna subito il comando. L’errore noto conserva la propria altezza alla correzione. Nella demo Button gestisce l’Onda. La modale conserva ingresso e ritorno. Il campo non aggiunge animazioni e rispetta la riduzione del movimento anche durante la modifica.

### Destructive Action Modal

29 dicembre 2026 · La modale sale di Spacing 12 mentre appare. Usa il ritmo di Sospesa e Foglio, 270 ms in ingresso e 180 ms al ritorno con `ease-in-out`. Il fondo sfuma nello stesso intervallo. Inverti dalla posizione visibile e lascia al dialogo nativo il focus immediato. Input conserva Impulso Soft. Button gestisce Onda, Disabled e Shaker durante l’attesa. Movimento ridotto e colori forzati arrestano la transizione anche sullo sfondo, senza replay.

### Modal

29 dicembre 2026 · Il blocco dello scorrimento conserva la posizione della pagina. Il corpo usa il movimento di Brace. Dopo la chiusura nativa mantieni il pannello nel livello superiore fino all’ultimo fotogramma effettivo di opacità e posizione, anche se una delle due transizioni termina più tardi. Una riapertura immediata annulla la rimozione in corso.

29 dicembre 2026 · Come Sospesa, Modal entra in 270 ms e rientra in 180 ms con `ease-in-out`. Al centro accompagna la dissolvenza con una salita di Spacing 12. Sotto 48 rem parti dal bordo inferiore. Il velo segue l’opacità del dialogo. Il CSS governa entrambi i versi e riparte dal fotogramma visibile. Chiudi subito il dialogo nativo, senza attendere la transizione. Interrompi anche il velo con movimento ridotto o colori forzati. Lascia a Button, Checkbox, Combobox e Toast le rispettive animazioni.

### Foglio

29 dicembre 2026 · La superficie scorre dal bordo scelto in 270 ms e rientra in 180 ms, con lo stesso ease-in-out di Sospesa. Solo il CSS del dialogo controlla la trasformazione. Inverti dalla posizione visibile e restituisci subito il focus alla chiusura. In movimento ridotto e colori forzati passa allo stato finale senza replay.

### Scroller

29 dicembre 2026 · Lascia nativi tocco, tastiera e scorrimento. Solo nella fila orizzontale, la rotella verso il basso va a destra e verso l’alto va a sinistra. Lascia scorrere la pagina ai limiti e quando la fila entra per intero. Conserva zoom e gesti orizzontali. Solo per gli scatti della rotella convertiti da Scroller accompagna la corsa per 180 ms. Somma gli scatti concordi e inverti dalla posizione visibile. Interrompi al tocco, alla presa di Brace o con la tastiera. Con movimento ridotto applica subito la destinazione. Usa il passo di Action Button per le frecce anche in verticale. Un nuovo comando sostituisce la destinazione. Al passaggio a movimento ridotto raggiungi subito l’ultima destinazione senza ripetere il gesto.

### Separatore

29 dicembre 2026 · La linea resta ferma. Nella guida, NavigationLink gestisce il feedback Ghost e il template di Button gestisce ingresso e apertura del codice. Il cambio di tema e la riduzione del movimento seguono lo Studio senza transizioni aggiuntive.

### Griglia

29 dicembre 2026 · Al passaggio di un puntatore preciso sfuma un velo Vermilion. Al focus interno usa il neutro della superficie. Mantieni la transizione in 210 ms con `ease-in-out`. Riparti dall’opacità corrente anche al rientro. Guide, croci, testo e geometria restano fermi. Con movimento ridotto applica subito lo stato e con colori forzati lascia visibile il focus nativo.

### Progress Bar

29 dicembre 2026 · [Progress Bar](../src/components/ProgressBar.css) condivide i tempi di Misura e Scia. Il riempimento scorre lungo la traccia in 320 ms e il colore cambia in 170 ms con `ease-in-out`. Mantieni fermi i separatori e aggiorna subito numero, fase e valore accessibile. Inverti dalla posizione visibile anche durante un cambio di colore. Con movimento ridotto o colori forzati interrompi entrambi i passaggi e mostra l’ultimo valore, senza replay al ripristino.

### Misura

29 dicembre 2026 · [Misura](../src/components/Misura.css) usa i tempi di Scia. Il valore accessibile e il numero cambiano subito. Gli archi seguono una sola percentuale in 320 ms e il colore cambia in 170 ms con `ease-in-out`. Inverti dal punto visibile. Nell’attesa il cerchio compie due giri in 1600 ms e si ferma. Al risultato interrompi la rotazione. Con movimento ridotto o colori forzati applica subito lo stato finale senza ripartenza al ripristino.

Spicchio condivide la percentuale animata di Misura. Il settore avanza dalle ore dodici e torna dal punto visibile in 320 ms. Il bordo rimane fermo. Testo e valore accessibile cambiano subito, senza interpolazione. Con movimento ridotto o colori forzati il settore raggiunge subito la posizione finale.

### Brace

Il 28 dicembre 2026 il titolare ha richiesto il progresso sulla traccia e una presa più evidente durante il gesto. Il browser gestisce posizione, lunghezza dell’indicatore e trascinamento. Presa nativa, indicatore e scia, sia neutra sia percorsa, passano insieme da 3 a 6 px (un quarto e metà di Spacing 12). Al passaggio e al ritorno usa una transizione breve e reversibile. Mantieni la presa anche se il puntatore esce durante il trascinamento. Con movimento ridotto il cambio è immediato.

Sulla pagina e nelle regioni interne, traccia e indicatore arrivano fino al bordo destro per lo scorrimento verticale e al bordo inferiore per quello orizzontale. La barra si allarga verso sinistra o verso l’alto e torna a riposo mantenendo fermo il bordo esterno. Compensa la variazione nello spazio interno dei contenuti. Il quarto pixel dal bordo non attiva la barra a riposo. Dopo l’espansione anche il sesto pixel consente il trascinamento. Nelle cornici arrotondate riserva a ogni estremità il raggio interno prima di calcolare la corsa. Sulla pagina usa la corsa intera. Arrotonda le due estremità esterne della traccia con Radius Full. La parte percorsa e quella neutra mantengono il profilo semicircolare anche durante il cambio di spessore.

L’indicatore arrotondato poggia direttamente sulla traccia. Mantieni entrambe le giunzioni continue, senza bordi del colore di fondo tra le parti, anche durante il trascinamento.

Non intercettare rotella, tasti o tocco. Non aggiungere inerzia, ritardi o animazioni di posizione. In colori forzati usa la barra di sistema. Se il browser espone solo i colori della barra, mantieni i colori di indicatore e traccia. Le barre a scomparsa seguono le preferenze del dispositivo.

### Nebbia

In una regione Brace ritaglia per ogni riga sia il velo sia il fronte sfumato. Segui lo scorrimento verticale e orizzontale anche durante il trascinamento. Conserva la selezione nativa quando il testo esce dal riquadro e ridisegna il velo al rientro. Il testo selezionato fuori dal riquadro mantiene il proprio velo indipendente.

Il 28 dicembre 2026 il titolare ha richiesto la selezione nativa con un velo Vermilion più leggero. Unire i frammenti contigui sulla stessa riga e contenere il velo entro l’interlinea, anche nei titoli in Instrument Serif. Applicare la sfocatura solo al colore, lasciando nitidi i caratteri.

Durante il trascinamento sfumare soltanto il lato esterno dell’estremo mobile, anche quando supera il punto di partenza. Al rilascio o annullamento dissolvere la sfumatura in 180 ms. Rimane il solo velo stabile, identico alla selezione da tastiera. Quando la selezione si chiude, togliere il velo.

Non cambiare la selezione, il focus, gli appunti o i gesti del browser. Un trascinamento iniziato sul testo non avvia il fumo. Lo sfondo conserva il gesto esistente. Con la tastiera o il movimento ridotto mostrare il velo stabile. Lasciare la selezione di sistema in colori forzati e quella nativa nei campi di modifica. Provare anche scorrimento, ridimensionamento e cambio della preferenza durante il gesto.

### Scia

Quando il browser riconosce una visita, cambia solo il colore a riposo. Il contorno di Impulso Soft segue il contenuto e conserva raggio M e tempi condivisi. Non aggiungere segni alla linea di Scia o alle icone. Il semplice passaggio, il focus e la preparazione delle risorse non segnano il link. Verifica sui due fondi in Movimento con mouse, tastiera e touch.

29 dicembre 2026 · Su Link la sottolineatura e il bagliore seguono il colore corrente del testo, anche al ritorno. Mantieni il bagliore discreto. Al passaggio o al focus visibile il tratto avanza da sinistra a destra. Una breve sfocatura accompagna il fronte, si dissolve prima dell’arrivo e lascia una linea nitida. All’uscita il tratto rientra verso sinistra. Se il gesto si inverte, proseguire dalla posizione visibile. Non sfocare testo e icone.

Con movimento ridotto mostrare subito il risultato, anche se la preferenza cambia in corsa. Conservare il contorno del focus e la navigazione al primo tocco. In Panoramica tenere ferme le copertine mentre si muovono i soggetti interni. Nei menu conservare gli indicatori condivisi.

### Link nello Studio

29 dicembre 2026 · Con Disabled su Link e NavigationLink ferma anche i gesti in corso. Mantieni solo il tratto a riposo quando previsto. Sopprimi il movimento delle icone, Impulso Soft e l’onda. Al ritorno disponibile valgono i tempi abituali.

28 dicembre 2026. La linea di Scia appartiene al testo di Link. Al passaggio avanza, al focus visibile si accompagna a Impulso Soft e durante la pressione passa a Border Strong. Se il testo è già sottolineato si usa la stessa linea. Le superfici della home mantengono l’onda. Non intercettare l’attivazione per completare un gesto. Il raggio di Link resta Radius M anche con il contorno Impulso Soft.

### Breadcrumbs Essenziale

29 dicembre 2026 · Il percorso e i link dei livelli intermedi cambiano soltanto colore con il ritmo condiviso `--icon-motion` ed ease-in-out, anche al ritorno. Il focus visibile conserva Impulso Soft con la sola eccezione cromatica approvata per Breadcrumbs. Usa lo stesso neutro della pressione per contorno e impulso. Il livello corrente resta fermo. Su richiesta del titolare i tre punti condividono il gesto di Dots Menu in tinta neutra. Nessuna linea, onda o animazione del menu. In movimento ridotto e colori forzati interrompi la transizione.

### NavigationLink

1 gennaio 2027 · In Fondamenti il menu laterale condivide con la demo Menu verticale lo scorrimento della selezione e il contrasto delle etichette. Quando la testata esce, solleva il menu di Spacing 16. Al ritorno riportalo in posizione. Segui i 300 ms della testata anche al cambio di direzione. Su mobile la seconda barra resta a portata di mano e segue il bordo inferiore della testata. Usa l’apertura di Select e la sua freccia. Con movimento ridotto applica subito la posizione finale. Verifica entrambe le disposizioni con `node scripts/check-foundations-nav.mjs <percorso-playwright>`.

1 gennaio 2027 · Al passaggio nel menu orizzontale la linea chiara parte dalla voce corrente e segue il puntatore. Usa la stessa griglia e la stessa transizione della linea attiva. Durante un’inversione riparti dalla posizione visibile. All’uscita rientra verso la selezione. Con movimento ridotto applica subito lo stato finale, anche a metà corsa. Prova testata ed esempio con `node scripts/check-section-hover.mjs <percorso-playwright>`.

29 dicembre 2026 · Nella testata dello Studio e nel Menu orizzontale di NavigationLink, la linea occupa la stessa colonna della voce corrente. Solo il cambio di voce anima la linea per 400 ms con `ease-in-out`. Se cambia la larghezza della finestra durante il gesto, elimina lo spostamento precedente già al primo layout. Con font tardivi segui i bordi aggiornati della voce. Prova anche l’inversione a metà percorso, la cronologia e il passaggio da 390 a 320 px con `node scripts/check-section-nav.mjs <percorso-playwright>` dopo la build.

29 dicembre 2026 · Nella demo Menu verticale lo sfondo passa dalla voce corrente alla nuova con la stessa transizione della linea orizzontale (400 ms, ease-in-out). Le etichette restano ferme e cambiano contrasto solo sotto lo sfondo. Aggiorna subito aria-current. Una nuova scelta riparte dalla posizione visibile. Con movimento ridotto termina subito sulla voce scelta, senza replay.

29 dicembre 2026 · Sui percorsi Ghost aggancia al primo fotogramma dell’Onda le transizioni di fondo, fronte e freccia ancora in attesa. Il browser può altrimenti rimandare l’avvio al fotogramma successivo, specie a freddo. `button-liquid.ts` usa il tempo del documento al `transitionrun` del fronte solo durante il passaggio. CSS mantiene durata, ritardo, curva e inversione. Non riavviare transizioni già partite o in pausa. L’ingresso della scheda rimane indipendente.

28 dicembre 2026. Per tornare all’indice o al sito usa la superficie Ghost con onda e freccia verso sinistra. Precedente e Successivo nelle schede usano lo stesso Ghost di Componenti. L’onda copre anche l’etichetta di direzione. La freccia si muove una sola volta verso l’esterno, a sinistra per Precedente e a destra per Successivo. Nelle altre righe di navigazione il fondo sfuma e la freccia accompagna la direzione. La barra mantiene il suo indicatore mobile e i menu distinguono la posizione corrente. Nessuna traccia di visita. «Scorri» e «Scegli il tuo gusto» mantengono Scia. Dal 29 dicembre 2026, nel passaggio a NavigationLink, conservano Scia anche i percorsi indicati in [Design](../DESIGN.md#navigationlink). Non applicare i colori di Link ai percorsi. Lascia il testo fermo, consenti l’inversione del gesto e arresta le transizioni con movimento ridotto.

### Button nello Studio

29 dicembre 2026 · Le otto anteprime usano le proprietà ufficiali. In Varianti prova la conferma per ciascun tipo. In Caricamento mostra solo gli shaker in corso, con testo o al posto della sola icona. Prova avvio e ripristino nelle tre taglie per entrambe le forme nel documento di test separato, senza alterare nome o ingombro. La registrazione locale precede la spunta di 900 ms. Conserva dimensioni, focus, nome e blocco delle attivazioni fino alla sua scomparsa. Con `showLabelWhileLoading` resta visibile il testo accanto allo shaker. La forma Rounded usa lo stesso ritaglio dell’Onda e lo stesso raggio della superficie.

Al passaggio il comando e il testo restano fermi. In Button il prefisso esplicito (`prefixIcon`) si sposta verso sinistra come il suffisso verso destra. Usa lo stesso spostamento di 4 px e la stessa transizione di 210 ms in entrambi i versi. Alla pressione rientrano. Con movimento ridotto, su touch e nei pulsanti disabilitati restano fermi. Su Primary, Secondary, Outline e Ghost il colore si espande dal centro con un contorno irregolare e sfumato. Su Primary e Secondary l’onda copre anche il bordo trasparente durante il passaggio e la pressione. Il testo e le icone restano nitidi. Button non ha sottolineatura.

Nel collaudo del 27 dicembre 2026 il titolare ha chiesto le stesse correnti della tenuta anche al passaggio. Il fronte accelera e rallenta con `ease-in-out` in entrambi i versi. L’uscita ripercorre le pieghe verso il centro, anche quando si inverte il gesto a metà. A espansione completa il colore resta uniforme e fermo.

Lo stesso giorno il titolare ha precisato che il passaggio deve evocare il fumo già percepibile al clic. Le scie si arrotolano e si dissolvono anche all’interno del fronte mentre raggiunge i bordi. Un clic breve durante il passaggio o un’altra pressione durante il rilascio riparte dalla forma visibile. Ogni attivazione resta immediata, senza accodare animazioni o lasciare un secondo cambio di fondo dopo il gesto.

Il 27 dicembre 2026 il titolare ha precisato che la pressione fa riemergere il fondo a riposo, anche se trasparente. Se il gesto continua, l’espansione si ferma al 60% della larghezza e il profilo oscilla solo per la durata della pressione. Al rilascio prosegue fino ai bordi. Il clic breve completa lo stesso gesto e non ritarda l’azione. L’uscita anticipata annulla la conferma. L’area attiva deve includere il punto di partenza del gesto.

In tenuta il colore si ripiega anche dentro l’onda. Le correnti hanno tempi e direzioni differenti, senza ripartire insieme. Il movimento si ferma al rilascio o all’annullamento. I campioni Active sono fermi finché non vengono premuti. Per tutte le varianti verificare che la posizione resti identica a riposo, al passaggio e alla pressione mantenendo centrati testo e icona.

Il 28 dicembre 2026 il titolare ha precisato la sequenza dopo un esito confermato. L’onda del clic raggiunge i bordi e il fondo resta nel colore di riposo finché la spunta è visibile. Ignorare le attivazioni successive senza riavviare la conferma. Solo quando riappare il contenuto, se il puntatore è ancora sul pulsante, far riaffiorare l’hover dal centro senza uno stacco uniforme. Se il puntatore è uscito o il gesto era un tocco senza hover, lasciare il fondo a riposo.

29 dicembre 2026 · Durante Loading si muove soltanto lo shaker Parisienne. [motion-shake](../src/motion/cycles.css) definisce un unico ciclo di 1400 ms per Shaker, Button, Action Button, campi di scelta e File Upload. Durante il trasferimento simulato conserva il progresso nativo accessibile e lascia visibile solo lo shaker come indicatore animato. Due scosse diagonali con una lieve rotazione del polso, poi una pausa. Al termine del caricamento rimuovere lo shaker. Con movimento ridotto conservare la sagoma ferma anche al cambio di preferenza durante il gesto.

Nello Studio la spunta conferma la registrazione di una prova locale o la copia riuscita del codice. Il semplice confronto delle taglie non mostra spunte. Mantenere nome, focus e dimensioni. Ripetere con tocco, Invio e Spazio, annullamento, azioni rapide e attivazione di movimento ridotto durante il gesto. In modalità ridotta mostrare subito i cambi di stato senza movimento.

### Split Button

29 dicembre 2026 · Ogni metà conserva l’Onda di Button e il proprio focus. Il prefisso segue Button, la freccia verso il basso usa anticipo e inversione di Chevron. Sospesa condivide con Dots Menu il movimento delle voci. L’apertura parte dalla larghezza dei due comandi insieme, sul bordo scelto, anche verso l’alto quando manca spazio. Con movimento ridotto applica subito rotazione e stato finale, anche durante il gesto.

### Action Button

29 dicembre 2026 · Nei comandi dei pannelli conserva il disegno durante l’apertura. La lente si avvicina, le lancette ruotano e il calendario si solleva. Le transizioni usano 210 ms e ripartono dal punto visibile. Alla pressione comprimi solo il simbolo. Con movimento ridotto applica subito lo stato finale senza ripetere il gesto. In Split Button conserva il movimento del chevron e quello dei fogli nella copia simulata, senza mostrare la spunta della copia reale.

29 dicembre 2026 · Per i passi numerici riusa la pressione e l’assestamento elastico di Number Input, anche nei comandi autonomi. Al passaggio si estende il tratto verticale del più o quello orizzontale del meno. Al rilascio il più sale, il meno scende e il segno torna al centro. Un solo gesto per pressione prolungata, senza muovere il pulsante. In movimento ridotto il valore cambia senza spostamenti né rimbalzi.

29 dicembre 2026 · L’occhio aperto invita a mostrare la password. Quando il testo diventa visibile le palpebre si incontrano, la pupilla si ritira e compaiono le ciglia. Il gesto inverso riapre lo stesso occhio. Usa il ritmo condiviso di 210 ms con `ease-in-out` e conserva il fotogramma nelle inversioni. Il tipo del campo e il nome accessibile cambiano subito. Con movimento ridotto applica lo stato finale senza replay.

29 dicembre 2026 · Chevron condivide con Collapse il disegno originale e il gesto. Anticipo di 18° in 140 ms soltanto all’ingresso del mouse, rotazione di 90° o 180° in 170 ms. La superficie autonoma resta quella di Button. Niente secondo bersaglio nel titolo di Collapse. Nei comandi incorporati rispetta le dimensioni del contenitore e i colori neutri di Breadcrumbs.

29 dicembre 2026 · Mantieni fermi il bersaglio e il centro del disegno. Le due linee esterne del menu formano la croce mentre quella centrale si accorcia. Collapse mantiene il proprio chevron. La copia raccoglie i fogli e disegna la spunta solo al successo, poi restituisce i fogli. La freccia si estende nella propria direzione e rientra alla pressione. Conserva il fotogramma corrente nelle inversioni. Con movimento ridotto mostra direttamente il risultato, senza ripartenza al ripristino.

29 dicembre 2026 · Al passaggio del mouse in Dots Menu si alza leggermente soltanto il punto centrale. All’apertura si ritira mentre gli esterni si allungano in una X. Inverti dal fotogramma raggiunto. Lo stesso vale in Breadcrumbs, senza spostare i link. La X autonoma compie un quarto di giro al passaggio del mouse e si contrae alla pressione. In File Upload un tratto si ritira mentre si disegna il cerchio di annullamento. Con movimento ridotto applica direttamente lo stato finale.

Il pannello di Dots Menu e le sue azioni usano gli stessi tempi, origine e interruzioni di Select Sospesa.

### Cursor e SmokeEffect nello Studio

1 gennaio 2027 · #339. Su richiesta del titolare estendi Cursor a tutto lo Studio, inclusi margini, testata, navigazione, ricerca, documentazione, codice e finestre aperte fuori dalle anteprime. Una sola gestione per documento mantiene il gesto anche passando tra esempi. Risolvi i percorsi dello Studio con le stesse regole usate per mostrare la pagina. La catena resta sulla pagina corrente e sulle sue sezioni, ↗ anticipa un cambio di pagina. Mostra Apri e Chiudi su menu e pannelli, Text nel codice selezionabile e la freccia verso l’alto per tornare in cima. Mantieni i gesti più specifici dei controlli, inclusi gli stati bloccati. Applica la soglia del lato corto di 128 px anche ai video. Nelle gallerie lascia disponibili lo scorrimento nativo e lo zoom.

1 gennaio 2027 · #336. Il simbolo segue la [destinazione](../DESIGN.md#link) anche se cambia a mouse fermo. I 20 gesti e le 15 prove aggiornano il catalogo di #334. Esegui `scripts/check-cursor-destinations.mjs` per collegamenti relativi e assoluti, nuova scheda, contatti, download, modali e stati indisponibili. Usa i tempi e il centro comuni anche sul comando Cambia scena.

1 gennaio 2027 · #336. Su richiesta del titolare, adatta il colore della scia alla luce locale di foto, illustrazioni e filmati. Un solo tratto deve schiarire le zone scure e scurire quelle chiare, anche quando il filmato si muove sotto il fumo già emesso. Mantieni visibili i filamenti sui mezzitoni. Il passaggio è continuo, senza commutare l’intera scia a una soglia di luminosità. Conserva la trasparenza, i tempi di Vortice e i limiti di emissione di #334. Verifica Tramonto e un gradiente con grigio medio con `scripts/check-cursor-contrast.mjs`, oltre alle prove di Chiaro e Scuro.

1 gennaio 2027 · #334. Il titolare estende i gesti e limita la scia alle grandi immagini e ai video. Le regole seguenti aggiornano le scelte del 28 e 29 dicembre.

- Il puntatore resta nativo, con la sola eccezione della [presa dello slider](#slider-superficie). Usa i 20 originali condivisi da 24 px con centro (12, 12). Il fondo inerte resta a riposo anche premendo. Mostra la barra sui comandi indisponibili, la clessidra durante l’attesa e il gesto dell’azione possibile al ritorno. Apri e Chiudi seguono lo stato del pannello, le frecce indicano la direzione e Riproduci e Pausa seguono il lettore. A mouse fermo aggiorna il gesto quando cambia il controllo.
- Anello e simboli condividono una dissolvenza di 168 ms con curva ease-in-out e scala dei segni dal 91%. Se il gesto si inverte prima dell’arrivo, riduci la durata in base alla distanza visibile da recuperare. Mantieni il limite di 200 ms, centro e fallback immediati.
- Solo il trascinamento primario iniziato sul media può disegnare. Il pennino segnala il tratto. Ritaglia la scia al media e termina l’emissione anche passando sopra un controllo. Sono esclusi gli sfondi della pagina, i testi, le miniature, i marchi e i comandi. Distinguere il clic che controlla il video da un trascinamento. Non alterare gli effetti propri dei componenti.
- Nella scheda, alle quattro illustrazioni grandi seguono quindici prove reali con i simboli e le istruzioni visibili anche su touch, poi il filmato con i comandi esterni. Le azioni della demo rimangono locali. Verifica anche con `scripts/check-cursor-media.mjs` e `scripts/check-cursor-slider.mjs`.

Il 28 dicembre 2026, dopo il confronto fra tre prove, il titolare ha chiesto di concentrarsi su una sola. Nello Studio resta Vortice. La successiva adozione nella landing è descritta sotto.

Il browser muove Cursor dal primo gesto. Il 28 dicembre 2026 il titolare ha rimosso la lente su sito e Studio e uniformato tutti e nove gli SVG a 24 × 24 px con centro attivo (12, 12). Conservare il segno centrale di ciascun gesto. L’anello si apre sul comando e si stringe alla pressione. Con i suggerimenti di compilazione automatica aperti, passando dal campo al fondo dell’anteprima si deve vedere Rest e al rientro Text. Il menu nativo resta sotto il controllo del browser. Lasciare sempre disponibile il puntatore di sistema fin dal caricamento delle immagini. Non nasconderlo e non sostituirlo con un elemento aggiornato da JavaScript.

Il 28 dicembre 2026 il titolare ha chiesto continuità fra i gesti. Interpolare il raggio e incrociare opacità e scala dei segni con la stessa curva `ease-in-out`. Il browser continua a gestire la posizione. In caso di interruzione ripartire dal fotogramma visibile e abbandonare la destinazione precedente. Se il browser ritarda un fotogramma, limita l’avanzamento della dissolvenza a partire dall’ultima immagine decodificata. Anello e segni devono attraversare insieme lo stato intermedio. Il gesto, il centro e il fallback sono immediati. Tornare allo stesso SVG originale entro 200 ms. Verificare anche i passaggi intermedi con `node scripts/check-cursor-transition.mjs <percorso-playwright>`.

Il 29 dicembre 2026 il titolare ha approvato Loading come decimo Cursor ufficiale, inizialmente nelle anteprime di Button. Usa una clessidra ferma nell’anello di 24 × 24 px, con centro attivo (12, 12) e fallback `progress`. Durante il caricamento `aria-busy` prevale sul blocco temporaneo `aria-disabled`. Conserva la barra per Disabled e torna a Hover a fine caricamento anche a mouse fermo. Dal 1 gennaio 2027 (#339) includi codice e documentazione. Mantieni i fallback nativi per touch, movimento ridotto e colori forzati. Verifica con `node scripts/check-button-cursor.mjs <percorso-playwright>`.

Al passaggio mantenere i pixel sottostanti invariati, senza filtri di rifrazione. Riconoscere il controllo sotto il mouse anche quando si attraversano i suoi figli. Campo di testo, immagine, card, collegamento, pulsante, trascinamento e comando indisponibile richiedono segnali distinti. Preservare selezione, inserimento, focus, annullamento e azione originale.

Il 28 dicembre 2026 il titolare ha richiesto fumo semitrasparente che resti sulla traiettoria del mouse. SmokeEffect funziona anche con il puntatore di sistema. Solo il movimento genera fumo. Densità, dispersione e turbolenza variano con la velocità e la direzione. Ogni tratto sale di 26 px, si espande fino al 30% e conserva la dissolvenza cubica di Vortice (850 ms). Lasciare visibile la superficie anche dopo più passaggi. All’uscita interrompere l’emissione e lasciare dissipare la scia. Motion si ferma al termine. Testi, icone, focus e onda mantengono il comportamento di Button.

Il 28 dicembre 2026, dopo la prova del fumo, il titolare ne ha confermato l’aspetto e ha limitato l’emissione al trascinamento con tasto principale premuto o dito sulla scena. Il solo passaggio, una pressione ferma e i comandi non generano fumo. Al rilascio o annullamento si esaurisce la scia esistente. Su touch mantenere il puntatore di sistema, lo zoom a due dita e lo scorrimento fuori dalla scena. Sul desktop conservare l’anello leggero e i simboli distinti fra gesti.

Il 28 dicembre 2026 il titolare ha sostituito i replay illustrativi con nove prove reali in `CursorPreviews.tsx`. Mantenere il bersaglio e la didascalia visibili. Usare il vero Cursor al passaggio, durante la pressione e al rilascio. Il campo accetta testo, il cursore di regolazione si trascina, la card e il link aprono le rispettive schede. Il comando indisponibile rimane disabilitato. Nessun puntatore aggiuntivo o riproduzione automatica. Con tastiera, touch, colori forzati e movimento ridotto i controlli mantengono le azioni native. Dopo la build verificare con `node scripts/check-cursor-frames.mjs <percorso-playwright>` e `node scripts/check-cursor-previews.mjs <percorso-playwright>`.

Con movimento ridotto o colori forzati escludere entrambi gli effetti. Verificare anche la variazione della preferenza durante il gesto, le inversioni e il rilascio fuori dal comando. La scena deve restare navigabile.

Il 28 dicembre 2026 il titolare ha rimosso le regolazioni, il confronto e i campioni separati. Alla scena seguono direttamente le nove anteprime. Conservare il fumo bianco sui fondi scuri e usare un grigio neutro leggero su Chiaro per rendere leggibile il gesto. Mantenere intensità 80%, sfocatura 3 px, diffusione 100% e dissolvenza 850 ms.

### Scorrimento della home e dello Studio

28 dicembre 2026 · Regola richiesta dal titolare e descritta in Fondamenti → Movimento. La testata esce verso l’alto in discesa e ricompare appena si risale. In Studio mantienila visibile anche durante il ripristino iniziale della posizione e all’apertura diretta di una sezione. In cima, con menu aperto o focus da tastiera nella barra, tienila visibile. Ignora i piccoli rimbalzi del bordo. Lascia libero lo scorrimento manuale e mantieni la barra di scorrimento del sistema.

Al fondo una linea centrata si apre sul bordo inferiore. Al passaggio o al focus si raccoglie in un cerchio con la freccia verso l’alto. Mantieni ferma l’area attiva e inverti il gesto all’uscita. Senza hover mostra il cerchio per il primo tocco. Il ritorno accelera e rallenta gradualmente, si può interrompere e arriva subito con movimento ridotto, anche al cambio di preferenza. La home conserva l’ancora nativa e lo Studio conserva la scheda. Il cambio di scheda resta immediato.

Dopo entrambe le build esegui `node scripts/check-page-scroll.mjs <percorso-playwright>`. Verifica anche le inversioni rapide, la leggibilità della barra sui fondi diversi e le altre schede dello Studio.

### Home e pagine del sito

31 dicembre 2026 · La home apre con il ritratto di un cocktail, racconta il bar, permette di esplorare i tre gusti e termina con il recapito. La galleria e i pannelli condividono la scelta. Cambiando foto si aggiornano nome, avanzamento, luce di fondo e profilo aperto. «Esplora i cocktail» raggiunge quel profilo con l’ancora nativa. Scegliendo un altro gusto si aggiorna anche la galleria. Chiudendo la descrizione resta visibile l’ultima foto. Button mantiene il segno più o meno e CollapsePanel gestisce l’apertura, il rientro e lo stato inerte.

Ogni sezione entra una volta con uno sfalsamento di 65 ms. `useSceneEntrance` avvia i tween GSAP con un solo IntersectionObserver. La linea dei link a larghezza variabile usa `useTargetLine`, con dissolvenza sul primo ingresso e spostamento tra le destinazioni successive. Testi e azioni restano disponibili durante l’ingresso. In movimento ridotto mostra subito lo stato finale, anche a gesto iniziato. Al ripristino tornano attive le interazioni senza ripetere gli ingressi. Dopo la build verifica anche con `node scripts/check-home-story.mjs <percorso-playwright>` a 1440, 390 e 320 px.

1 gennaio 2027 · #334. Nella home il fumo segue solo le tre fotografie grandi, nella galleria, sul brindisi e nel dettaglio dei gusti. Lascia liberi Contatti, margini e testo sovrapposto. Mantieni Cursor senza lente, scorrimento verticale e zoom su touch. Movimento ridotto e colori forzati ripristinano il puntatore di sistema e fermano il fumo. I link conservano le destinazioni native. Verificare con `node scripts/check-home-cursor.mjs <percorso-playwright>`.

Nella testata della home la linea accompagna il passaggio e il focus fra i due link testuali, senza suggerire che una sezione sia selezionata in modo permanente. Su mobile il menu si espande dal bordo destro del pulsante e si richiude lì. Esc riporta il focus al comando.

La galleria mantiene fissi i livelli delle fotografie e muove insieme foto e avanzamento. Nei gusti, il segno più si apre in un meno mentre la descrizione si distende e la foto ritrova il fuoco. Verificare anche più cambi rapidi e la chiusura dell'ultima scelta. In modalità ridotta si passa subito allo stato finale.

Le ancore della home restano native. Su passaggio o focus anticipare una sola volta il documento interno di destinazione fra home e informative. Escludere ancore locali, recapiti e siti esterni. Le informative entrano con un breve spostamento e restano leggibili senza JavaScript.

Dopo la build eseguire `node scripts/check-home-motion.mjs <percorso-playwright>` con Chrome e Playwright già disponibili. Controllare anche visivamente origine, arrivo e inversione del gesto.

### Gesti delle nove anteprime dello Studio

- In Colori il bianco guida l’ingresso e gli altri campioni lo seguono in ordine fino alla loro posizione.
- In Tipografia le due famiglie convergono da direzioni opposte su una linea di base comune.
- In Gradienti un punto centrale Vermilion si espande e rivela il radiale.
- In Spaziature un blocco unico si separa in cinque barre. In Dimensioni il quadrato maggiore parte dal centro e libera gli altri nelle rispettive posizioni.
- In Raggi e bordi le linee nascono dal basso e una sfumatura segue il loro tracciato, anche lungo le curve concentriche. In Materiali i piani sovrapposti si separano e acquistano profondità. I campioni in Fondamenti restano fermi per facilitare il confronto.
- Movimento mantiene la scia rapida originale. In Marchio una fascia luminosa scopre il logotipo senza modificare l’SVG.

## Implementazione

React gestisce markup, semantica e stato discreto. GSAP gestisce coreografie e future scene guidate dallo scroll. Motion (`motion/react`, non un secondo pacchetto `framer-motion`) gestisce feedback e transizioni di stato. CSS basta per hover semplici.

Un writer per proprietà su ogni elemento. Se entrambi i motori servono nello stesso componente, usare wrapper diversi. Niente listener scroll, loop RAF o setState per ogni frame aggiuntivi.

`MotionProvider` legge la preferenza OS tramite una sola sottoscrizione `matchMedia` e `useSyncExternalStore`. Il contesto condiviso alimenta `MotionConfig` (always/never), GSAP e il controllo di replay. `LazyMotion` e i componenti `m` limitano il codice Motion caricato. Non ci si affida a MotionConfig per fermare GSAP: il valore condiviso è una dipendenza di `useGSAP`, che salta la coreografia in modalità ridotta e ripristina i propri stili con il cleanup scoped e `revertOnUpdate`. Replay e StrictMode restano gestiti dallo stesso contesto. Il contenuto parte leggibile. Nessuna animazione infinita.

La verifica browser ha rilevato che il primo bootstrap fermava GSAP al cambio live della preferenza ma lasciava attivo il replay. La sottoscrizione condivisa corregge questo caso; verificare anche il cambio a pagina aperta, non solo il caricamento iniziale.

`src/lib/gsap.ts` registra `useGSAP`. Importare e registrare ScrollTrigger qui quando esiste una prima scena reale, con cleanup locale, letture/scritture raggruppate e refresh motivati da modifiche del layout. Non chiamare `killAll()` per smontare un componente.

`src/motion/scene-tokens.ts` contiene solo i valori usati dalla schermata iniziale. Sono valori di implementazione da calibrare sui contenuti reali, non motion guideline approvate. Gli esempi delle skill non giustificano creare token, hook o motori duplicati.
