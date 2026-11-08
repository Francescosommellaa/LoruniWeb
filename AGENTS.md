# Loruni website — istruzioni operative

## Progetto corrente

Dal 2026-11-05 `A:/Loruni` è un nuovo progetto, repository privata `Francescosommellaa/loruni-website`. L'utente ha svuotato la precedente app. La migrazione Framer e il suo catalogo sono storico: non ripristinarli o imporne font/componenti senza richiesta.

Leggere `PRODUCT.md`, `DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/MOTION.md` e `docs/SKILLS.md` per il contesto corrente. Distinguere fatti confermati, implementazione provvisoria e proposte. Preservare lavoro locale e concorrente.

## Brain Loruni

Usare soltanto i tool MCP `loruni_brain` per il vault, mai filesystem o shell. All'inizio chiamare `get_task_context`, leggere le note pertinenti e verificare il repository corrente. Prima delle scritture chiamare anche `check_ui_task`: per task non UI dichiarare `not_applicable`.

Salvare decisioni, prove, vincoli e questioni durevoli nella stessa task. Rileggere prima di `write_file`, aggiornare `00_System/index.json` per nuove note; chiudere con `append_file` su `00_System/session-log.md` e rileggere. Non trasformare proposte in approvazioni. Nessun segreto o log grezzo. Se MCP manca, segnalare il blocco senza aggirarlo. La memoria globale Codex si modifica solo su richiesta esplicita.

## Skill: routing e precedenza

La richiesta dell'utente e questi vincoli prevalgono sui default delle skill. Leggere solo la skill pertinente, senza caricare tutti i framework insieme. Skill versionate in `.agents/skills/`; provenienza in `.agents/skills.lock.json`.

- Nuova direzione visiva: `design-taste-frontend` come supporto, dopo aver chiarito il brief reale.
- Critica, polish e hardening: `impeccable`, con il contesto di questo repository.
- Decisioni UX specifiche: `ui-ux-pro-max`, ricerca esplicita e verifica del risultato. Non copiare automaticamente il design system generato.
- GSAP: skill ufficiali `gsap-core`, `gsap-react`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-performance` secondo necessità.
- Motion: `motion-foundations` e `motion-patterns` ECC come riferimenti; `docs/MOTION.md` e i token reali del progetto prevalgono sugli import di esempio.
- React/performance: `react-best-practices`; revisione: `web-design-guidelines`, `accessibility`, `verification-loop`.

Usare le capacità ECC quando utili, senza applicare l'intero workflow. L'installazione di skill non autorizza hook, deploy, servizi esterni, scritture di memoria, creazione di agenti o wizard estranei al lavoro richiesto. Il bootstrap infrastrutturale non è una commissione per disegnare il sito completo: le decisioni di prodotto ancora aperte restano aperte. Il brief animato Loruni prevale sulle restrizioni stilistiche generiche di Taste; gli esempi Next.js delle skill non cambiano lo stack Vite.

## Logo e UI

`Logo/` contiene gli originali: preservarli. Usare `Brand` per logo completo, wordmark e simbolo. Non ridisegnare il marchio, non ricomporlo come testo, non deformarlo, non usare filtri di colore e non supporre trasparenza nei JPG. Derivati riproducibili con `pnpm brand:sync`, controllo `pnpm brand:check`; provenienza in `docs/brand-assets.json`.

GSAP per coreografie/scroll, Motion per feedback/stato discreto, CSS per effetti semplici. Un solo writer per proprietà, cleanup scoped e reduced motion. Niente listener scroll/RAF duplicati o stato React per frame. Niente smoothing aggiuntivo senza una necessità dimostrata.

## Privacy della landing e sviluppi futuri

LORUNI è una landing di un cocktail bar, senza pagamenti/account/prenotazioni online. Le decisioni del titolare sono centralizzate in `src/lib/privacy-policy.ts`, con procedura in `docs/PRIVACY-OPERATIONS.md`. MFA confermata dal titolare; DPO e DPIA non richiesti per il perimetro attuale, da rivalutare solo se cambia il rischio/trattamento.

Prima di aggiungere moduli, email automatizzate, storage, database, embed, tag o nuove destinazioni: definire dati/finalità/base, destinatari, durata e decorrenza, cancellazione effettiva incluse copie e blocco/revoca se facoltativo. Riutilizzare le durate e `retentionDeadline`/`retentionExpired` per i record gestiti; un job va implementato e verificato nel backend reale prima della raccolta, non simulato nel browser. Nessun rinnovo della retention per una semplice lettura/modifica. Aggiornare informative e valutare revisione CMP se cambiano finalità/servizi.

`pnpm privacy:check`, incluso in CI tramite `pnpm check`, segnala nuove primitive di persistenza/rete nei sorgenti: estenderlo con una prova di scadenza/cancellazione della funzionalità prima di adattare il controllo. Non è uno scanner esaustivo di SDK o una certificazione GDPR. Durate e contratti dei fornitori non sono imposti dai timer del sito; non presentarli come verificati se non lo sono. Nessun archivio server dedicato a consensi/incidenti richiesto come default della landing; procedura minima interna e prove proporzionate.

## Verifica

`pnpm check`: typecheck, lint, brand, skill, consenso, privacy e build. Browser su desktop/mobile con tastiera, link, asset, console e reduced motion. Verifiche proporzionate; non introdurre una suite frontend per il solo bootstrap. Non dichiarare prove di touch fisico, screen reader o cross-browser non eseguite.
