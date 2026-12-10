# LoruniWeb — istruzioni operative

## Progetto corrente

Il sito è ripartito il 5 novembre 2026 su richiesta del titolare. La migrazione Framer e il suo catalogo sono storico: non ripristinarli o imporne font/componenti senza richiesta.

Per la UX leggi le sezioni pertinenti di `PRODUCT.md` e `DESIGN.md`. Apri `docs/MOTION.md` per animazione e reduced motion e `docs/ARCHITECTURE.md` quando cambia la struttura o un confine tecnico. Distinguere fatti confermati, implementazione provvisoria e proposte. Preservare lavoro locale e concorrente.

Dal 3 dicembre 2026 la root è `A:/LoruniWeb` e il nome GitHub è `Francescosommellaa/LoruniWeb`. I vecchi nomi nei report datati restano storia. Le skill sono versionate in `.agents/skills/`, secondo l'alternativa richiesta dal titolare; non dipendono da una cartella centrale o da junction. Il Brain condiviso usa il perimetro MCP `web` per questo sito e `general` per informazioni di famiglia, senza importare contratti del gestionale.

## LoruniBrain

Per Loruni usa solo MCP `loruni_brain` per il vault `A:/LoruniBrain`.
All’inizio chiama `get_task_context` con `project: web` e la richiesta
concreta. Usa `general` per una questione condivisa. Gli estratti orientano la
ricerca. Apri una nota completa soltanto per un fatto necessario che manca e
verifica le fonti correnti richieste da Contract-First e dalla task.
Prima delle scritture chiama anche `check_ui_task` nello stesso perimetro.
Per lavoro tecnico o documentale inizia la descrizione con `not_applicable`.

Le decisioni e la verifica live del sito seguono le fonti Web.

Aggiorna la nota proprietaria con fatto durevole, stato, fonte e data.
Distingui approvato, implementato, proposto e aperto. Rileggi prima di
`write_file`, usa `includeRevision` e `expectedRevision` quando disponibili
e aggiorna l’indice se cambia una voce. Chiudi con un riepilogo breve nel
`00_System/session-log.md` e rileggi gli aggiornamenti. Evita segreti, log
grezzi e duplicati. Se MCP manca, segnala il blocco e prosegui con le fonti
del repository. La memoria globale Codex si modifica solo su richiesta esplicita.

## Uso delle skill

Dal 11 dicembre 2026, per hosting, deploy, review React e interfaccia su Vite usa prima `.agents/skills/cloudflare-pages-review/SKILL.md`. Le skill Vercel originali restano snapshot storici con attribuzioni intatte, non istruzioni di hosting attive. Non introdurre SDK Vercel, servizi a pagamento o framework estranei allo stack. I deploy Cloudflare Pages seguono `main`; le anteprime automatiche restano disabilitate. Studio richiede Access verificato su tutti gli URL e asset prima della pubblicazione.

La richiesta del titolare, Contract-First e le fonti del progetto prevalgono
sugli esempi delle skill. Seleziona in autonomia solo le righe pertinenti.
Per ogni skill scelta apri `.agents/skills/<nome>/SKILL.md` del repository
corrente e i soli riferimenti necessari, una volta per task finché validi.
Per una correzione banale o una verifica ordinaria, usa direttamente il comando
o la fonte del progetto quando bastano. Per uno stesso nome vale la copia
locale, fissata in `.agents/skills.lock.json`. Usa le capacità ECC quando
coprono un'esigenza specifica; l'installazione da sola non autorizza wizard,
delegazione, hook, servizi a pagamento, deploy o scritture di memoria.

| Quando serve | Skill |
| --- | --- |
| Progettazione, redesign, audit UX/UI o modifica di interazioni | `context-first-ux` prima delle soluzioni, per contesto reale, alternative e criteri osservabili. Per difetti locali usa la modalità ridotta. |
| Critica, polish o hardening di una UI esistente | `impeccable`, concentrandoti sui difetti che richiedono la sua verifica. |
| Direzione visiva di una nuova UI | `design-taste-frontend`, dopo il brief e nel perimetro approvato. |
| Feedback, gesti, transizioni e altri dettagli di interazione | `emil-design-eng` per il dettaglio di comportamento. |
| Ricerca UX per un problema preciso | `ui-ux-pro-max`, verificando l'output contro il sito corrente. |
| GSAP | `gsap-react` per React e cleanup, `gsap-core` per tween e media query, `gsap-timeline` per sequenze, `gsap-scrolltrigger` per scroll, `gsap-performance` per problemi misurati. |
| Motion e React | `motion-foundations` per fondamenti, `motion-patterns` per un pattern specifico, `cloudflare-pages-review` per prestazioni React. |
| Accessibilità, revisione web, evidenza di consegna | `accessibility`, `cloudflare-pages-review` o `verification-loop` secondo l'esito da verificare. |

Brand, contenuti confermati e contratti Motion/GSAP del sito sono autorevoli.
L'esempio Loruni allegato a Context-first UX riguarda il gestionale.
Preserva lo stack Vite e il brief animato già approvato. Le decisioni di
prodotto aperte seguono Contract-First. Provenienza in [docs/SKILLS.md](docs/SKILLS.md).

## Contract-First

Prima di modificare comportamento, contratti o interazioni, cita la fonte
corrente e stabilisci cosa deve essere osservabile. Usa le decisioni già
approvate. Se manca una scelta rilevante o due fonti incompatibili cambiano
l’esito, chiedi al founder solo quella decisione e lascia ferma la parte
interessata. Per documentazione e correzioni banali basta la verifica mirata.

Per cambiamenti a sorgenti o contratti, prepara prima dell’implementazione i
trailer qui sotto dopo l’oggetto e una riga vuota nel messaggio Git. Passa il file a
 `pnpm contract:check -- --preflight <file>`. Usa gli stessi trailer nel
commit, incluso il messaggio finale di squash o merge se introduce cambiamenti protetti. `preserved` identifica un vincolo già valido. Per cambiare una
decisione usa `approved` dopo la risposta del founder, cita l’approvazione
nel trailer `Contract-Approval` e aggiorna la fonte canonica prima del
codice. `pending` blocca anche il controllo automatico.

```text
Contract-Decision: preserved
Contract-Source: PRODUCT.md
Contract-Behavior: Risultato osservabile e stato vietato da esercitare
Contract-Proof: scripts/check-consent.mjs
```

Ripeti i trailer Source, Behavior o Proof per i soli vincoli davvero toccati.
La prova deve fallire ripristinando il difetto, o con una variante negativa
equivalente. Per la UI usa l’interazione e l’esito percepibile sul dispositivo o
viewport pertinente. Verifica inclusi ed esclusi, visibilità effettiva oltre al
nome accessibile e conferme dalla fonte autorevole. Controlla i percorsi
adiacenti di sicurezza, accessibilità e compatibilità che la modifica può
alterare. Se manca una prova necessaria registra il limite e lascia la modifica
fuori dalla consegna. L’automazione verifica riferimenti e decisioni dichiarate;
la corrispondenza tra contratto, asserzioni e comportamento richiede revisione.

## Logo e UI

`Logo/` contiene gli originali: preservarli. Usare `Brand` per logo completo, wordmark e simbolo. Non ridisegnare il marchio, non ricomporlo come testo, non deformarlo, non usare filtri di colore e non supporre trasparenza nei JPG. Derivati riproducibili con `pnpm brand:sync`, controllo `pnpm brand:check`; provenienza in `docs/brand-assets.json`.

GSAP per coreografie/scroll, Motion per feedback/stato discreto, CSS per effetti semplici. Un solo writer per proprietà, cleanup scoped e reduced motion. Niente listener scroll/RAF duplicati o stato React per frame. Niente smoothing aggiuntivo senza una necessità dimostrata.

## Privacy della landing e sviluppi futuri

LORUNI è una landing di un cocktail bar, senza pagamenti/account/prenotazioni online. Le decisioni del titolare sono centralizzate in `src/lib/privacy-policy.ts`, con procedura in `docs/PRIVACY-OPERATIONS.md`. MFA confermata dal titolare; DPO e DPIA non richiesti per il perimetro attuale, da rivalutare solo se cambia il rischio/trattamento.

Prima di aggiungere moduli, email automatizzate, storage, database, embed, tag o nuove destinazioni: definire dati/finalità/base, destinatari, durata e decorrenza, cancellazione effettiva incluse copie e blocco/revoca se facoltativo. Riutilizzare le durate e `retentionDeadline`/`retentionExpired` per i record gestiti; un job va implementato e verificato nel backend reale prima della raccolta, non simulato nel browser. Nessun rinnovo della retention per una semplice lettura/modifica. Aggiornare informative e valutare revisione CMP se cambiano finalità/servizi.

`pnpm privacy:check`, incluso in CI tramite `pnpm check`, segnala nuove primitive di persistenza/rete nei sorgenti: estenderlo con una prova di scadenza/cancellazione della funzionalità prima di adattare il controllo. Non è uno scanner esaustivo di SDK o una certificazione GDPR. Durate e contratti dei fornitori non sono imposti dai timer del sito; non presentarli come verificati se non lo sono. Nessun archivio server dedicato a consensi/incidenti richiesto come default della landing; procedura minima interna e prove proporzionate.

## Verifica

`pnpm check`: typecheck, lint, brand, skill, consenso, privacy e build. Browser su desktop/mobile con tastiera, link, asset, console e reduced motion. Verifiche proporzionate; non introdurre una suite frontend per il solo bootstrap. Non dichiarare prove di touch fisico, screen reader o cross-browser non eseguite.
