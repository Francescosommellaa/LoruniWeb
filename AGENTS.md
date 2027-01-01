# LoruniWeb — istruzioni operative

Prima delle fonti applica la sezione LoruniBrain anche in analisi. Riusa il contesto già acquisito per la task. Resta nel progetto assegnato. Limita la lettura alle fonti pertinenti, senza scansioni o ripetizioni. Conserva le letture integrali obbligatorie.

## Progetto corrente

Il sito è ripartito il 5 novembre 2026 su richiesta del titolare. La migrazione Framer e il suo catalogo sono storico: non ripristinarli o imporne font/componenti senza richiesta.

Per la UX leggi le sezioni pertinenti di `PRODUCT.md` e `DESIGN.md`. Apri `docs/MOTION.md` per animazione e reduced motion e `docs/ARCHITECTURE.md` quando cambia la struttura o un confine tecnico. Distinguere fatti confermati, implementazione provvisoria e proposte. Preservare lavoro locale e concorrente.

Dal 3 dicembre 2026 la root è `A:/LoruniWeb` e il nome GitHub è `Francescosommellaa/LoruniWeb`. I vecchi nomi nei report datati restano storia. Le skill sono versionate in `.agents/skills/`, secondo l'alternativa richiesta dal titolare; non dipendono da una cartella centrale o da junction. Il Brain condiviso usa il perimetro MCP `web` per questo sito e `general` per informazioni di famiglia, senza importare contratti del gestionale.

## Git, collaborazione e rilasci

Policy approvata dal Founder l'11 dicembre 2026 per LoruniWeb. I due sviluppatori sono ChatGPT e Antigravity; il Founder decide le priorità e autorizza i rilasci.

- Due soli branch permanenti: `main` (produzione, default, collegato a Cloudflare Pages) e `loruni-dev` (integrazione e sviluppo). Non rinominare `main` senza una migrazione coordinata delle integrazioni.
- Prima di iniziare, leggi AGENTS.md su `loruni-dev`, aggiorna i riferimenti Git, verifica stato locale, branch, issue e PR aperte; preserva modifiche altrui anche non pubblicate. Assegna un responsabile per task e dichiara scope, file/contratti interessati e stato in un'issue o PR. Se gli scope si sovrappongono, coordina prima di scrivere; niente sovrascritture o force push.
- Per lavori non concorrenti, usa `loruni-dev` quando libero e pubblica commit atomici, descrittivi e verificati. Se i due sviluppatori lavorano contemporaneamente, oppure serve isolare un intervento rischioso, crea da `loruni-dev` aggiornato un branch breve `loruni-nomedellavoro` (es. `loruni-homepage`). Non usare branch permanenti per agente, backup, checkpoint o audit. Un branch per task, non per sessione; prima di una nuova task concludi quella precedente o dichiara esplicitamente la sospensione.
- Integra i branch temporanei tramite PR verso `loruni-dev`, con diff circoscritto, review di compatibilità e CI superata sul commit candidato. Non integrare lavoro incompleto o con verifiche necessarie fallite. Dopo integrazione e verifica di assenza di lavoro esclusivo utile, elimina il branch remoto e locale del lavoro concluso. Non cancellare branch attivi o lavoro altrui senza coordinamento.
- `loruni-dev` può contenere più lavori completati prima del rilascio. Nessun push diretto, force push, auto-merge o merge non autorizzato su `main`: usa PR da `loruni-dev` verso `main`, approvazione esplicita del Founder per il candidato identificato da SHA e controlli CI positivi. Applica anche le regole Contract-First e di integrità dei test. Non fingere protezioni tecniche non disponibili: in loro assenza valgono comunque le restrizioni operative; segnala il limite.
- Cloudflare Pages: produzione esclusivamente da `main`; anteprime automatiche disabilitate per contenere il consumo di build. Sviluppo e prove in locale o CI, con dati/configurazioni non produttivi; eventuali preview manuali solo se necessarie e autorizzate. Nessuna modifica DNS, servizio a pagamento o deploy produttivo senza autorizzazione. Studio mantiene il vincolo Access già stabilito.
- Identifica i rilasci effettivi con tag SemVer, GitHub Release e changelog; associa commit, esito CI e deploy Cloudflare. Dopo un rilascio o hotfix approvato riallinea `loruni-dev` senza perdere lavoro, e verifica sito e rollback. Un hotfix urgente parte dalla versione operativa in branch temporaneo autorizzato e viene reintegrato anche in sviluppo.
- Mantieni il repository pulito: verifica periodicamente branch e PR conclusi, aggiorna LoruniBrain nel perimetro web quando disponibile e comunica al Founder blocchi, divergenze, verifiche e lavori sospesi. Le regole di LoruniApps non si trasferiscono automaticamente a LoruniWeb.

## LoruniBrain

Solo MCP `loruni_brain`. Inizia con `get_task_context` e la richiesta concreta in `web` (`general` per temi condivisi). Per UI e prima delle scritture usa `check_ui_task` nello stesso ambito. Fuori UI inizia con `not_applicable`. Approfondisci solo le note necessarie e verifica le fonti correnti.

Le decisioni e la verifica live del sito seguono le fonti Web.

Conserva nella nota proprietaria fatti durevoli, data, fonte e stato distinto fra proposto, approvato, attuato e aperto. Rileggi prima di `write_file` e usa `includeRevision` e `expectedRevision` se disponibili. Aggiorna l’indice se cambia una voce. Chiudi con `append_file` su `00_System/session-log.md` e rileggi i salvataggi. Escludi segreti, log grezzi e duplicati. Se MCP manca segnala il blocco e prosegui solo con fonti indipendenti. Memoria globale solo su richiesta esplicita.

## Uso delle skill

Per ogni obiettivo parti dalla fonte diretta o dalla guida locale pertinente in `.agents/skills/<nome>/SKILL.md`. A parità di nome prevale la copia fissata nel [manifest](.agents/skills.lock.json). Aggiungi solo competenze distinte. Richiesta del titolare, Contract-First e contratti prevalgono sugli esempi. Se una guida manca dichiaralo e usa le fonti disponibili. Nessuna skill autorizza download, deleghe, hook, scritture di memoria, servizi, spese o deploy.

| Esigenza | Prima scelta |
| --- | --- |
| Contenuti già dati da ordinare in un racconto, anche ipotetico | `loruni-web-storytelling` per sequenza, immagini e movimento accessibile. Non riaprire brief o brand. |
| Bisogni, navigazione o problema di interazione ancora da decidere | `context-first-ux` solo se rimane una scelta UX distinta. Modalità ridotta per un difetto locale. |
| Feedback, gesti e transizioni discrete | CSS o Motion esistenti. `emil-design-eng` per il dettaglio percettivo quando serve. |
| GSAP | `gsap-core` per tween e stagger, `gsap-react` per scope, replay e cleanup, `gsap-performance` per costi di rendering identificati. [Timeline e ScrollTrigger](docs/SKILLS.md#sequenze-e-scroll) solo se pertinenti. |
| Build pubblica, route statiche, asset e consegna Pages | `cloudflare-pages-review` limitata al sito. Per normale lavoro React usa le fonti locali. |

Usa [fonti e complementi](docs/SKILLS.md) per standard web, audit tecnico, prestazioni e privacy. Preserva il brief animato, lo stack Vite e i vincoli sui costi. Nessun SDK di hosting o framework estraneo introdotto dagli esempi.

## Contract-First

Prima di modificare comportamento, contratti o interazioni, cita la fonte
corrente e stabilisci cosa deve essere osservabile. Usa le decisioni già
approvate. Se manca una scelta rilevante o due fonti incompatibili cambiano
l’esito, chiedi al founder solo quella decisione e lascia ferma la parte
interessata. Per documentazione e correzioni banali basta la verifica mirata.

Per cambiamenti a sorgenti o contratti, prepara prima dell’implementazione i
trailer qui sotto dopo l’oggetto e una riga vuota nel messaggio Git. Passa il file a
 `node scripts/contract-check.mjs web --preflight <file>`. Usa gli stessi trailer nel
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

GSAP per coreografie/scroll, Motion per feedback/stato discreto, CSS per effetti semplici. Un solo writer per proprietà, cleanup scoped e reduced motion. Al cambio della preferenza di movimento, interrompi la coreografia e disabilita anche il replay finché la riduzione è attiva. Mantieni leggibili i contenuti e utilizzabili gli altri controlli. Niente listener scroll/RAF duplicati o stato React per frame. Niente smoothing aggiuntivo senza una necessità dimostrata.

## Regola permanente del Motion System

Decisione vincolante del titolare del 1 gennaio 2027 per tutto il Design System. Centralizza il meccanismo, armonizza il movimento, preserva l’identità. Prima di introdurre un gesto consulta [Movimento](docs/MOTION.md) e le primitive in `src/motion/`. Usa i token e i meccanismi comuni. Unifica anche le simulazioni dello stesso comportamento e parametrizza durata, curva, direzione, intensità, dissolvenza e condizioni di attivazione. Non duplicare localmente una soluzione equivalente.

Conserva forma, natura, comportamento e varianti intenzionali approvate. Non accorpare effetti con scopi diversi per la sola somiglianza visiva. Il titolare autorizza la manutenzione tecnica e l’armonizzazione della stessa famiglia. Per modifiche sostanziali a un effetto approvato chiedi prima il suo consenso esplicito. Restano valide le regole di integrità delle prove.

A ogni audit del Design System esegui `pnpm motion:check` e la [verifica del riuso](docs/DESIGN-SYSTEM-AUDIT.md#verifica-del-riuso). Riporta anche differenze intenzionali, duplicazioni residue e limiti. Una scansione statica da sola non dimostra l’equivalenza visiva.

## Privacy della landing e sviluppi futuri

LORUNI è una landing di un cocktail bar, senza pagamenti/account/prenotazioni online. Le decisioni del titolare sono centralizzate in `src/lib/privacy-policy.ts`, con procedura in `docs/PRIVACY-OPERATIONS.md`. MFA confermata dal titolare; DPO e DPIA non richiesti per il perimetro attuale, da rivalutare solo se cambia il rischio/trattamento.

Prima di aggiungere moduli, email automatizzate, storage, database, embed, tag o nuove destinazioni: definire dati/finalità/base, destinatari, durata e decorrenza, cancellazione effettiva incluse copie e blocco/revoca se facoltativo. Riutilizzare le durate e `retentionDeadline`/`retentionExpired` per i record gestiti; un job va implementato e verificato nel backend reale prima della raccolta, non simulato nel browser. Nessun rinnovo della retention per una semplice lettura/modifica. Aggiornare informative e valutare revisione CMP se cambiano finalità/servizi.

`pnpm privacy:check`, incluso in CI tramite `pnpm check`, segnala nuove primitive di persistenza/rete nei sorgenti: estenderlo con una prova di scadenza/cancellazione della funzionalità prima di adattare il controllo. Non è uno scanner esaustivo di SDK o una certificazione GDPR. Durate e contratti dei fornitori non sono imposti dai timer del sito; non presentarli come verificati se non lo sono. Nessun archivio server dedicato a consensi/incidenti richiesto come default della landing; procedura minima interna e prove proporzionate.

## Verifica

`pnpm check`: typecheck, lint, brand, skill, consenso, privacy e build. Browser su desktop/mobile con tastiera, link, asset, console e reduced motion. Verifiche proporzionate; non introdurre una suite frontend per il solo bootstrap. Non dichiarare prove di touch fisico, screen reader o cross-browser non eseguite.
