# Skill per Loruni — ricerca e setup del 2026-11-05

16 skill sono installate nel progetto, con fonti in `.agents/skills.lock.json`, licenze/notices forniti conservati e hash verificabili con `pnpm skills:check`. Le fonti Git mantengono il commit; il pacchetto utente `context-first-ux` conserva lo ZIP originale e il suo SHA-256. Le installazioni globali e il plugin ECC non sono stati sostituiti. Nessun hook o servizio esterno è stato attivato implicitamente.

## Context-first UX — 3 dicembre 2026

Il [contratto di integrazione](CONTEXT-FIRST-UX.md) descrive precedenza,
complementi, provenienza e valutazioni. Context-first UX guida il metodo;
Impeccable, Taste ed Emil restano complementari. Le regole del sito,
brand originale, accessibilità e contratti Motion/GSAP restano autorevoli.

## Riscontri storici della preparazione

I commenti e gli issue sono esperienze individuali, non un benchmark comparativo o una garanzia di qualità. Stars e marketing non sono stati usati come misura di efficacia.

| Strumento | Fonte verificata e riscontro | Impiego nel progetto |
| --- | --- | --- |
| Taste 2.5 | [Sorgente](https://github.com/Leonxlnx/taste-skill). Include regole stilistiche, asset e strumenti browser. Un [issue d'uso](https://github.com/Leonxlnx/taste-skill/issues/173) mostra che la sola installazione non basta sempre a ottenere il comportamento atteso. | Supporto alla direzione visiva e al controllo delle soluzioni generiche, selezionato quando il brief richiede direzione visiva. Le sue regole di categoria non possono impedire il sito animato richiesto da Loruni. Non importare il suo starter HTML o un secondo motore motion sopra React/GSAP. |
| Impeccable 4.8 | [Sorgente](https://github.com/pbakaus/impeccable) e [release](https://github.com/pbakaus/impeccable/releases). Ci sono [raccomandazioni di utenti Codex](https://www.reddit.com/r/codex/comments/1tbcid3/what_ai_tools_do_you_guys_use_for_ui_design/), insieme a [segnalazioni Windows/PowerShell](https://github.com/pbakaus/impeccable/issues/760). | Critica, audit e polish. Launcher Windows verificato su questo checkout; contesto reale in PRODUCT.md e DESIGN.md. Detector manuale disponibile, senza installare hook globali. |
| UI/UX Pro Max | [Sorgente](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Un [resoconto d'uso](https://www.reddit.com/r/ClaudeAI/comments/1t24gan/few_months_of_frontenddesign_uiuxpromaxskill/) descrive incoerenze anche con più skill sovrapposte; un [issue](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/issues/109) segnala problemi di percorsi Codex su Windows. | Database di guida UX da interrogare per un'esigenza specifica. Percorsi Claude adattati al base-dir della skill nel checkout corrente. Output sempre verificato prima dell'uso. |
| GSAP ufficiale | [Skill mantenute da GreenSock](https://github.com/greensock/gsap-skills) e [guida React](https://gsap.com/resources/React/). | Fonte primaria per API, cleanup, timeline, scroll e performance, preferita a preset anonimi. |
| Vercel | [Agent skills ufficiali](https://github.com/vercel-labs/agent-skills). | React best practices e Web Interface Guidelines come review mirate; gli esempi Next non cambiano lo stack Vite. Il repository upstream non espone un file LICENSE alla revisione installata: questo fatto è registrato, senza attribuirgli una licenza inventata. |
| ECC | [Sorgente](https://github.com/affaan-m/ECC). | Accessibility, Motion foundations/patterns e verification loop, adattati al perimetro e ai comandi reali del progetto. Nessuna suite, delegazione o scrittura di memoria automatica derivata dai default. |

La scelta pratica è assegnare ruoli diversi alle skill e conservare le decisioni nel progetto, senza sommare prompt in conflitto.

## Uso per task

La [selezione per task](../AGENTS.md#uso-delle-skill) sostituisce il catalogo automatico di contesto tramite `.codex/config.toml`. Usare le revisioni locali fissate nel manifest, comprese quelle di Impeccable e Taste validate sul sito.

## Comandi verificati

Da PowerShell nella root:

```powershell
# Carica il contesto esistente, una volta per sessione di design
& '.\.agents\skills\impeccable\scripts\impeccable.cmd' context --target src/App.tsx

# Detector mirato sui sorgenti UI
& '.\.agents\skills\impeccable\scripts\impeccable.cmd' detect --json src/App.tsx src/App.css src/index.css src/components/Brand.tsx

# Query con un singolo intento; UTF-8 esplicito su Windows
python -X utf8 '.agents/skills/ui-ux-pro-max/scripts/search.py' 'reduced motion animation' --domain ux -n 2

# Tool Taste, usato solo come smoke check; non applica la palette al sito
node '.agents/skills/design-taste-frontend/scripts/start.mjs' deal --page service --history .taste-skill/smoke-history.json

pnpm skills:check
```

Il launcher Impeccable ha caricato PRODUCT.md e DESIGN.md; il detector ha restituito `[]` sui quattro target. La query UX ha restituito indicazioni pertinenti su reduced motion ed eccesso di animazioni. Taste ha eseguito il proprio dealer. Il suo browser audit completo non è stato usato per certificare la schermata di bootstrap.

La query sperimentale `creative studio minimal monochrome --design-system` ha classificato il prodotto come Photography Studio; il tentativo più preciso `digital agency website` è ricaduto su General. Nessuno dei due sistemi generati è stato adottato o persistito. Questo è un limite osservato: il dato proposto non sostituisce il brief Loruni.

## Aggiornamenti e limiti

Installazione eseguita con lo skill-installer Codex da revisioni GitHub fissate; per GSAP il download zip ha avuto un timeout, risolto con il metodo Git dello stesso installer. Il solo adattamento di istruzioni riguarda il percorso di ricerca UI/UX Pro Max; è registrato nel lock.

Prima di aggiornare leggere upstream e differenze, conservare licenze/notices, verificare script e riferimenti, poi sigillare intenzionalmente con `node scripts/check-skills.mjs --seal`. Non eseguire `--seal` per nascondere un controllo fallito. Il normale check verifica, non aggiorna.

Non sono stati aggiunti framework di video generativo, scroll smoothing, WebGL, shadcn o skill di backend senza un bisogno corrente. Gli strumenti browser disponibili nell'ambiente servono per verifiche concrete. La pagina iniziale non richiede una nuova suite frontend.

Emil è ora installato localmente con snapshot originale. La libreria centrale
sperimentale è stata rimossa; fonti e integrità restano versionate per progetto.

## Aggiornamento Cloudflare — 11 dicembre 2026

La nuova skill locale `cloudflare-pages-review` sostituisce la selezione operativa dei consigli Vercel con regole originali per Pages/Vite, composizione React, performance, accessibilità, sicurezza e deploy gratuiti. Le copie upstream e gli archivi originali rimangono integri per provenienza e audit; non sono dipendenze runtime né istruzioni di hosting attive. Il digest della nuova skill è fissato nel manifest. Nessun aggiornamento o rimozione di controlli esistenti.
