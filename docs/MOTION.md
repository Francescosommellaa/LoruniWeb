# Ownership del movimento

## Continuità delle interazioni

Indicazioni del titolare del 26 dicembre 2026 per LoruniWeb. Durante la progettazione identifica l’origine del gesto, l’elemento che si muove e il punto di arrivo. Verifica anche il percorso inverso e le interruzioni. Le durate citate sono quelle dello Studio e si possono calibrare sul contesto.

- **Navigazione.** Una sola linea segue la sezione attiva. Parte dalla posizione visibile anche se l’utente cambia direzione e si adatta alla larghezza della nuova voce. Anima la scelta dell’utente. Quando il font arriva in ritardo o la finestra cambia dimensione, allinea subito la linea al testo senza avviare un secondo spostamento. Verifica primo clic a freddo, cambi rapidi e cronologia.
- **Menu.** La superficie nasce dal bordo del pulsante, inizialmente con la sua larghezza. Si espande verso lo spazio disponibile e si ritrae nello stesso punto. Prova sia il primo fotogramma sia la posizione finale, su desktop e mobile. Mantieni leggibili le voci e verifica Tab, Esc e tocco esterno.
- **Anteprime.** Tutte le immagini della stessa raccolta reagiscono con un movimento coerente. Nello Studio la scia dura 360 ms. Applica la sfocatura al livello grafico, lascia ferme le etichette e conserva il marchio integro. Il tocco apre la destinazione al primo gesto.
- **Cambio pagina.** Mostra subito il contenuto e accompagna l’ingresso con uno spostamento breve (180 ms nello Studio). Anticipa al passaggio e al focus solo le risorse interne mancanti, senza duplicare richieste o contattare il sito esterno. Controlla la rete prima e dopo l’attivazione.
- **Movimento ridotto.** Mantieni il risultato finale e il focus anche al cambio di preferenza durante l’effetto. Verifica che la pagina rimanga utilizzabile senza animazioni.

## Implementazione

React gestisce markup, semantica e stato discreto. GSAP gestisce coreografie e future scene guidate dallo scroll. Motion (`motion/react`, non un secondo pacchetto `framer-motion`) gestisce feedback e transizioni di stato. CSS basta per hover semplici.

Un writer per proprietà su ogni elemento. Se entrambi i motori servono nello stesso componente, usare wrapper diversi. Niente listener scroll, loop RAF o setState per ogni frame aggiuntivi.

`MotionProvider` legge la preferenza OS tramite una sola sottoscrizione `matchMedia` e `useSyncExternalStore`. Il contesto condiviso alimenta `MotionConfig` (always/never), GSAP e il controllo di replay. `LazyMotion` e i componenti `m` limitano il codice Motion caricato. Non ci si affida a MotionConfig per fermare GSAP: il valore condiviso è una dipendenza di `useGSAP`, che salta la coreografia in modalità ridotta e ripristina i propri stili con il cleanup scoped e `revertOnUpdate`. Replay e StrictMode restano gestiti dallo stesso contesto. Il contenuto parte leggibile. Nessuna animazione infinita.

La verifica browser ha rilevato che il primo bootstrap fermava GSAP al cambio live della preferenza ma lasciava attivo il replay. La sottoscrizione condivisa corregge questo caso; verificare anche il cambio a pagina aperta, non solo il caricamento iniziale.

`src/lib/gsap.ts` registra `useGSAP`. Importare e registrare ScrollTrigger qui quando esiste una prima scena reale, con cleanup locale, letture/scritture raggruppate e refresh motivati da modifiche del layout. Non chiamare `killAll()` per smontare un componente.

`src/lib/motion-tokens.ts` contiene solo i valori usati dalla schermata iniziale. Sono valori di implementazione da calibrare sui contenuti reali, non motion guideline approvate. Gli esempi delle skill non giustificano creare token, hook o motori duplicati.
