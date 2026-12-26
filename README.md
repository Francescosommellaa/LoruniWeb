# LoruniWeb

LoruniWeb è il sito pubblico di Loruni, separato dal gestionale interno LoruniApps. Stack: React, Vite, TypeScript strict, Tailwind CSS, GSAP e Motion. Repository privata `Francescosommellaa/LoruniWeb`.

## Avvio

Node 24 consigliato (minimo 22.12), pnpm 11.24.0.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` genera `dist/`, incluse le due informative statiche; `pnpm preview` serve la build. Hosting Cloudflare Pages scelto il 10 dicembre 2026; progetto Git collegato, pubblicazione da verificare. La schermata iniziale è un punto di partenza, non il sito completo né una direzione visiva finale approvata.

## Qualità

```powershell
pnpm check
```

Esegue typecheck, lint dei sorgenti del progetto, controllo dei token e dei loghi, integrità delle skill, test di consenso e privacy e build. I file delle skill sono materiale upstream: non vengono riscritti per soddisfare il lint dell'app. La CI ripete questi controlli su Linux; nessuna suite frontend è stata aggiunta al bootstrap.

## Consenso cookie

CookieConsent 3.2.1 self-hosted con categorie facoltative opt-in, comando nel footer e Consent Mode v2. GTM si carica solo dopo consenso a Statistiche o Marketing. L’utente conferma il collaudo Preview del bridge, con pubblicazione GTM separata. Le informative locali `/privacy-policy` e `/cookie-policy` sono collegate e leggibili senza consenso, ma restano in revisione: [dati mancanti, prove e deploy manuale](docs/LEGAL-PAGES.md). [Guida consenso](docs/COOKIE-CONSENT.md), [prove precedenti](docs/COOKIE-CONSENT-VERIFICATION.md). `pnpm consent:check` esegue i soli test della logica, senza browser o rete.

## Design System e loghi

[Guida e varianti in DESIGN.md](DESIGN.md). Usa le variabili CSS globali o le classi tipografiche, ad esempio `type-ui-body-m` e `type-brand-display-l`. Per i marchi in piccolo usa `<Brand variant="wordmark" tone="paper" />` su scuro e `tone="ink"` su chiaro.

Dopo un nuovo export Figma in `design/design-tokens.tokens.json` esegui `pnpm design:sync`. Dopo una modifica degli originali in `Logo/` esegui `pnpm brand:sync`. Verifica entrambi con `pnpm check`.

## Skill e contesto

Per scegliere la competenza pertinente segui [il routing](AGENTS.md#uso-delle-skill). Il [manifest](.agents/skills.lock.json) identifica le copie locali. [Fonti specialistiche e provenienza](docs/SKILLS.md).

Leggere [AGENTS.md](AGENTS.md), [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), [architettura](docs/ARCHITECTURE.md) e [motion](docs/MOTION.md). LoruniBrain mantiene la memoria tramite MCP. Le vecchie note sulla migrazione Framer sono storico, non l'implementazione di questo nuovo repository.

Il brief commerciale resta aperto: pubblico, struttura delle pagine, copy definitivo, portfolio e recapiti pubblici da mostrare. L’hosting Cloudflare Pages sostituisce la precedente piattaforma; la pubblicazione e le condizioni dell’account vanno verificate. Per lo stato delle informative e le verifiche di pubblicazione, consultare [il documento dedicato](docs/LEGAL-PAGES.md).
