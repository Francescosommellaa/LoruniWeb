# LoruniWeb — istruzioni operative

## Progetto corrente

Il sito è ripartito il 5 novembre 2026 su richiesta del titolare. La migrazione Framer e il suo catalogo sono storico: non ripristinarli o imporne font/componenti senza richiesta.

Leggere `PRODUCT.md`, `DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/MOTION.md` e `docs/SKILLS.md` per il contesto corrente. Distinguere fatti confermati, implementazione provvisoria e proposte. Preservare lavoro locale e concorrente.

Dal 3 dicembre 2026 la root è `A:/LoruniWeb` e il nome GitHub è `Francescosommellaa/LoruniWeb`. I vecchi nomi nei report datati restano storia. Le skill sono versionate in `.agents/skills/`, secondo l'alternativa richiesta dal titolare; non dipendono da una cartella centrale o da junction. Il Brain condiviso usa il perimetro MCP `web` per questo sito e `general` per informazioni di famiglia, senza importare contratti del gestionale.

## LoruniBrain

Usare soltanto i tool MCP `loruni_brain` per il vault `A:/LoruniBrain`, mai filesystem o shell. All'inizio chiamare `get_task_context`, leggere le note pertinenti e verificare il repository corrente. Prima delle scritture chiamare anche `check_ui_task`: per task non UI dichiarare `not_applicable`.

Salvare decisioni, prove, vincoli e questioni durevoli nella stessa task. Rileggere prima di `write_file`, aggiornare `00_System/index.json` per nuove note; chiudere con `append_file` su `00_System/session-log.md` e rileggere. Non trasformare proposte in approvazioni. Nessun segreto o log grezzo. Se MCP manca, segnalare il blocco senza aggirarlo. La memoria globale Codex si modifica solo su richiesta esplicita.

## Skill: routing e precedenza

La richiesta dell'utente e questi vincoli prevalgono sui default delle skill. Leggere solo la skill pertinente, senza caricare tutti i framework insieme. Skill versionate in `.agents/skills/`; provenienza in `.agents/skills.lock.json`.

Per progettazione, redesign, audit UX/UI e modifiche alle interazioni usare `context-first-ux` come riferimento metodologico principale: contesto reale, problema, alternative e accettazione. PRODUCT, DESIGN, contenuti confermati, brand e contratti Motion/GSAP restano autorevoli. Per difetti locali usare la modalità ridotta. Impeccable, Taste ed Emil Kowalski (`emil-design-eng`) sono complementari, da leggere soltanto quando utili. L'esempio Loruni incluso nella skill descrive il gestionale: non trasferirne al sito ruoli, dispositivi, token o funzionalità. Conservare gli originali e documentare separatamente le correzioni proposte e gli esiti delle valutazioni.

- Contesto, progettazione, redesign, audit UX/UI e interazioni: `context-first-ux` prima delle scelte visive.
- Nuova direzione visiva: `design-taste-frontend` come supporto, dopo aver chiarito il brief reale.
- Critica, polish e hardening: `impeccable`, con il contesto di questo repository.
- Dettagli di interazione e movimento utile: `emil-design-eng`, installata localmente come complemento.
- Decisioni UX specifiche: `ui-ux-pro-max`, ricerca esplicita e verifica del risultato. Non copiare automaticamente il design system generato.
- GSAP: skill ufficiali `gsap-core`, `gsap-react`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-performance` secondo necessità.
- Motion: `motion-foundations` e `motion-patterns` ECC come riferimenti; `docs/MOTION.md` e i token reali del progetto prevalgono sugli import di esempio.
- React/performance: `react-best-practices`; revisione: `web-design-guidelines`, `accessibility`, `verification-loop`.

Usare le capacità ECC quando utili, senza applicare l'intero workflow. L'installazione di skill non autorizza hook, deploy, servizi esterni, scritture di memoria, creazione di agenti o wizard estranei al lavoro richiesto. Il bootstrap infrastrutturale non è una commissione per disegnare il sito completo: le decisioni di prodotto ancora aperte restano aperte. Il brief animato Loruni prevale sulle restrizioni stilistiche generiche di Taste; gli esempi Next.js delle skill non cambiano lo stack Vite.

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

### Integrità dei test: nessun PASS cambiando la prova

Un test fallito resta fallito finché il prodotto non soddisfa lo stesso criterio.
Riproduci con test, dati, ambiente e comando originali; identifica l'asserzione
fallita, correggi il prodotto e riesegui prima lo stesso test invariato, poi
i controlli pertinenti. Per una prova nuova di regressione, mostra anche che
fallisce senza la correzione (o con una variante negativa equivalente).

Questa regola vale **anche fuori da Git e dalla CI**: prove locali manuali,
browser, script temporanei, test scritti durante la task e comandi di debug.
Prima di modificare il prodotto, fissa la prova di accettazione: contesto,
passaggi o comando, condizione osservabile e, per la UI, view, dispositivo
o viewport e stato dell'interfaccia. Conserva nel resoconto l'esito iniziale
e un riferimento riproducibile alla prova originale, anche se non versionata.

In diagnosi puoi aggiungere prove diverse, ma etichettale come diagnostiche:
non sostituiscono la prova originale e un loro PASS non chiude il lavoro.
Se la prova originale non è ripetibile, dichiarala NON VERIFICATA e spiega
cosa manca; non passare a una prova più facile. A fine task, confronta la prova
prima/dopo e allega un riscontro pertinente (output, screenshot nel viewport
stabilito o traccia), senza segreti. Se il criterio cambia dopo approvazione,
riporta separatamente l'esito del criterio originale e quello del nuovo.

Non cambiare, nemmeno temporaneamente, asserzioni, soglie, baseline/snapshot,
mock, fixture, selettori o viewport per far sparire un fallimento. Non saltare
test, ridurre copertura o suite, né usare retry o configurazioni che nascondono
l'esito. Per esempio, un'icona non visibile non supera il test solo perché
il nodo esiste nel DOM: va verificata la visibilità effettiva nella stessa view.

Se il test, la baseline o il criterio sembrano sbagliati o obsoleti, non
modificarli in autonomia. Prima chiedi un'approvazione esplicita al founder:
indica test, errore, fonte che dimostra cosa è sbagliato, diff proposto e
quale garanzia resta. Un generico «sistema i test» non vale come approvazione
di cambiare il criterio. Dopo l'approvazione tieni il cambio della prova
separato e riesegui mostrando che il comportamento errato fallisce ancora.

Nel resoconto indica comando e risultato reale: PASS, FAIL, SALTATO o NON
ESEGUITO. Riporta anche eventuali esiti intermittenti e limiti di ambiente.
Se il controllo necessario non passa, non segnare la correzione come verificata
e non rilasciarla; prosegui solo con il lavoro indipendente.

## Logo e UI

`Logo/` contiene gli originali: preservarli. Usare `Brand` per logo completo, wordmark e simbolo. Non ridisegnare il marchio, non ricomporlo come testo, non deformarlo, non usare filtri di colore e non supporre trasparenza nei JPG. Derivati riproducibili con `pnpm brand:sync`, controllo `pnpm brand:check`; provenienza in `docs/brand-assets.json`.

GSAP per coreografie/scroll, Motion per feedback/stato discreto, CSS per effetti semplici. Un solo writer per proprietà, cleanup scoped e reduced motion. Niente listener scroll/RAF duplicati o stato React per frame. Niente smoothing aggiuntivo senza una necessità dimostrata.

## Privacy della landing e sviluppi futuri

LORUNI è una landing di un cocktail bar, senza pagamenti/account/prenotazioni online. Le decisioni del titolare sono centralizzate in `src/lib/privacy-policy.ts`, con procedura in `docs/PRIVACY-OPERATIONS.md`. MFA confermata dal titolare; DPO e DPIA non richiesti per il perimetro attuale, da rivalutare solo se cambia il rischio/trattamento.

Prima di aggiungere moduli, email automatizzate, storage, database, embed, tag o nuove destinazioni: definire dati/finalità/base, destinatari, durata e decorrenza, cancellazione effettiva incluse copie e blocco/revoca se facoltativo. Riutilizzare le durate e `retentionDeadline`/`retentionExpired` per i record gestiti; un job va implementato e verificato nel backend reale prima della raccolta, non simulato nel browser. Nessun rinnovo della retention per una semplice lettura/modifica. Aggiornare informative e valutare revisione CMP se cambiano finalità/servizi.

`pnpm privacy:check`, incluso in CI tramite `pnpm check`, segnala nuove primitive di persistenza/rete nei sorgenti: estenderlo con una prova di scadenza/cancellazione della funzionalità prima di adattare il controllo. Non è uno scanner esaustivo di SDK o una certificazione GDPR. Durate e contratti dei fornitori non sono imposti dai timer del sito; non presentarli come verificati se non lo sono. Nessun archivio server dedicato a consensi/incidenti richiesto come default della landing; procedura minima interna e prove proporzionate.

## Verifica

`pnpm check`: typecheck, lint, brand, skill, consenso, privacy e build. Browser su desktop/mobile con tastiera, link, asset, console e reduced motion. Verifiche proporzionate; non introdurre una suite frontend per il solo bootstrap. Non dichiarare prove di touch fisico, screen reader o cross-browser non eseguite.
