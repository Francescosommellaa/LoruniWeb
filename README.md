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

Esegue typecheck, lint dei sorgenti del progetto, controllo dei loghi, integrità delle skill, sei test unitari del consenso e build. I file delle skill sono materiale upstream: non vengono riscritti per soddisfare il lint dell'app. La CI ripete questi controlli su Linux; nessuna suite frontend è stata aggiunta al bootstrap.

## Consenso cookie

CookieConsent 3.2.1 self-hosted con categorie facoltative opt-in, comando nel footer e Consent Mode v2. GTM si carica solo dopo consenso a Statistiche o Marketing. L’utente conferma il collaudo Preview del bridge, con pubblicazione GTM separata. Le informative locali `/privacy-policy` e `/cookie-policy` sono collegate e leggibili senza consenso, ma restano in revisione: [dati mancanti, prove e deploy manuale](docs/LEGAL-PAGES.md). [Guida consenso](docs/COOKIE-CONSENT.md), [prove precedenti](docs/COOKIE-CONSENT-VERIFICATION.md). `pnpm consent:check` esegue i soli test della logica, senza browser o rete.

## Logo

Gli originali sono in `Logo/`. Per la UI usare `Brand`, con `variant="full" | "wordmark" | "icon"` e `tone="ink" | "paper"`. Usare `decorative` quando il marchio è già nominato dal link o dal contesto. Dimensioni e composizione appartengono al consumer.

```powershell
pnpm brand:sync
pnpm brand:check
```

La generazione mantiene invariati i path originali, adatta solo il canvas dei derivati e conserva l'inventario SHA256 in `docs/brand-assets.json`. `Type=Watermark` nei nomi degli export indica il wordmark. Un JPG non diventa trasparente per il nome del file.

## Skill e contesto

16 skill locali in `.agents/skills/`, fissate alle revisioni di `.agents/skills.lock.json`. Fonti, riscontri d'uso, comandi e limiti: [docs/SKILLS.md](docs/SKILLS.md). Le nuove skill sono rilevate dall'agente dal turno successivo; in questa task gli strumenti sono stati invocati direttamente.

Leggere [AGENTS.md](AGENTS.md), [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), [architettura](docs/ARCHITECTURE.md) e [motion](docs/MOTION.md). LoruniBrain mantiene la memoria tramite MCP. Le vecchie note sulla migrazione Framer sono storico, non l'implementazione di questo nuovo repository.

Il brief commerciale resta aperto: pubblico, struttura delle pagine, copy definitivo, portfolio e recapiti pubblici da mostrare. L’hosting Cloudflare Pages sostituisce la precedente piattaforma; la pubblicazione e le condizioni dell’account vanno verificate. Per lo stato delle informative e le verifiche di pubblicazione, consultare [il documento dedicato](docs/LEGAL-PAGES.md).
