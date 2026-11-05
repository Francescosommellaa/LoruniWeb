# Ownership del movimento

React gestisce markup, semantica e stato discreto. GSAP gestisce coreografie e future scene guidate dallo scroll. Motion (`motion/react`, non un secondo pacchetto `framer-motion`) gestisce feedback e transizioni di stato. CSS basta per hover semplici.

Un writer per proprietà su ogni elemento. Se entrambi i motori servono nello stesso componente, usare wrapper diversi. Niente listener scroll, loop RAF o setState per ogni frame aggiuntivi.

`MotionProvider` legge la preferenza OS tramite una sola sottoscrizione `matchMedia` e `useSyncExternalStore`. Il contesto condiviso alimenta `MotionConfig` (always/never), GSAP e il controllo di replay. `LazyMotion` e i componenti `m` limitano il codice Motion caricato. Non ci si affida a MotionConfig per fermare GSAP: il valore condiviso è una dipendenza di `useGSAP`, che salta la coreografia in modalità ridotta e ripristina i propri stili con il cleanup scoped e `revertOnUpdate`. Replay e StrictMode restano gestiti dallo stesso contesto. Il contenuto parte leggibile. Nessuna animazione infinita.

La verifica browser ha rilevato che il primo bootstrap fermava GSAP al cambio live della preferenza ma lasciava attivo il replay. La sottoscrizione condivisa corregge questo caso; verificare anche il cambio a pagina aperta, non solo il caricamento iniziale.

`src/lib/gsap.ts` registra `useGSAP`. Importare e registrare ScrollTrigger qui quando esiste una prima scena reale, con cleanup locale, letture/scritture raggruppate e refresh motivati da modifiche del layout. Non chiamare `killAll()` per smontare un componente.

`src/lib/motion-tokens.ts` contiene solo i valori usati dalla schermata iniziale. Sono valori di implementazione da calibrare sui contenuti reali, non motion guideline approvate. Gli esempi delle skill non giustificano creare token, hook o motori duplicati.
