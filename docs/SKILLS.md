# Competenze di LoruniWeb

[Routing operativo](../AGENTS.md#uso-delle-skill) · [Manifest](../.agents/skills.lock.json)

Per il racconto usa il brief in [PRODUCT](../PRODUCT.md) e i limiti della [base visiva](../DESIGN.md). Mantieni la home distinta dalle informative. Il [contratto del movimento](MOTION.md) e il provider condiviso determinano il comportamento, anche al cambio in corsa della preferenza di movimento. Nessun altro motore, listener globale o set di token derivato da esempi esterni.

## Sequenze e scroll

Fonti GreenSock fissate alla stessa revisione delle tre skill locali. Aprire solo la guida pertinente.

- [GSAP Timeline](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-timeline/SKILL.md) per coordinare più passaggi, posizioni relative, etichette o riproduzione. Un singolo tween con stagger non lo richiede.
- [GSAP ScrollTrigger](https://github.com/greensock/gsap-skills/blob/aed9cfd3277740755f6bfc1155c7aa645403b760/skills/gsap-scrolltrigger/SKILL.md) per una scena scroll approvata. Prima di introdurla considerare lettura statica, scorrimento nativo, focus, layout, cleanup locale e riduzione del movimento. La registrazione compete a `src/lib/gsap.ts` solo se necessaria.

Se manca accesso alla rete, sono consultabili nella cronologia Git del sito alla base `24d57440dc71fd61d4e4de12938a43ec82d11672`, sotto `.agents/skills/gsap-timeline/SKILL.md` e `.agents/skills/gsap-scrolltrigger/SKILL.md`. Leggerle con `git show <revisione>:<percorso>` senza ripristinare file. Per il ciclo di vita vedi [GSAP React](https://gsap.com/resources/React/). Per il feedback vedi [Motion accessibile](https://motion.dev/docs/react-accessibility) e [Emil Design Engineering](https://github.com/emilkowalski/skills/blob/0f2e23b32bb1265e84cff8d3e75785fec953fb1b/skills/emil-design-eng/SKILL.md).

## Complementi mirati

- Per un problema UX riusa la fase di contesto locale. Refero solo per ricerca aperta autorizzata, senza materiale privato. Evita un secondo brief.
- Per una decisione su HTML, CSS o API usa Modern Web Guidance se disponibile. Per un audit tecnico usa UIAudit. Considera ordine di lettura, focus, tastiera, contrasto, alternative, riduzione del movimento e accessibilità della gestione del consenso.
- Per misure autorizzate usa `web-perf` se disponibile. Separa caricamento, stabilità del layout, risposta all’input e costo di una scena. Playwright può documentare interazioni browser, con limiti espliciti su emulazione, dispositivi e tecnologie assistive.
- Per dati, tag o nuovi destinatari parti da [consenso](COOKIE-CONSENT.md) e [operazioni privacy](PRIVACY-OPERATIONS.md). Secure Engineering per variazioni di rischio. Nessuna telemetria aggiuntiva. Per consegna segui [architettura](ARCHITECTURE.md) e [informative](LEGAL-PAGES.md), distinguendo le prove storiche dallo stato corrente.

## Provenienza e aggiornamenti

Il [manifest](../.agents/skills.lock.json) fissa file, fonti, licenze e digest. Le guide proprietarie contengono istruzioni originali e una nota di titolarità. Context-first UX v1.0.0 è il pacchetto del titolare, senza licenza dichiarata. Conserva integralmente file, riferimenti, eval e [ZIP originale](../.agents/skill-references/context-first-ux-v1.0.0.zip). Lo ZIP serve ai controlli di integrità. L’esempio sul gestionale non trasferisce vincoli al progetto.

Prima di aggiornare una skill, motivare il bisogno, leggere differenze e licenze e allineare cartelle, rinvii e manifest. Preservare i byte originali dove richiesto. Non risigillare per occultare differenze. Recuperare le versioni precedenti con Git. Evitare archivi paralleli, collegamenti ad altri checkout e dipendenze dal profilo personale.

Le tre guide GSAP e la guida Emil sono originali upstream fissati, con le rispettive [attribuzioni](../THIRD_PARTY_NOTICES.md). Il controllo di progetto è `pnpm skills:check` quando autorizzato. La disponibilità dei file non prova la selezione automatica.
