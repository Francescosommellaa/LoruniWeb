# Loruni website

Nuovo avvio del sito Loruni: React, Vite, TypeScript strict, Tailwind CSS, GSAP e Motion. Repository privata `Francescosommellaa/loruni-website`.

## Avvio

Node 24 consigliato (minimo 22.12), pnpm 11.24.0.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` genera `dist/`; `pnpm preview` serve la build. Nessun deploy è configurato. La schermata iniziale è un punto di partenza, non il sito completo né una direzione visiva finale approvata.

## Qualità

```powershell
pnpm check
```

Esegue typecheck, lint dei sorgenti del progetto, controllo dei loghi, integrità delle skill e build. I file delle skill sono materiale upstream: non vengono riscritti per soddisfare il lint dell'app. La CI ripete questi controlli su Linux; nessuna suite frontend è stata aggiunta al bootstrap.

## Logo

Gli originali sono in `Logo/`. Per la UI usare `Brand`, con `variant="full" | "wordmark" | "icon"` e `tone="ink" | "paper"`. Usare `decorative` quando il marchio è già nominato dal link o dal contesto. Dimensioni e composizione appartengono al consumer.

```powershell
pnpm brand:sync
pnpm brand:check
```

La generazione mantiene invariati i path originali, adatta solo il canvas dei derivati e conserva l'inventario SHA256 in `docs/brand-assets.json`. `Type=Watermark` nei nomi degli export indica il wordmark. Un JPG non diventa trasparente per il nome del file.

## Skill e contesto

14 skill locali in `.agents/skills/`, fissate alle revisioni di `.agents/skills.lock.json`. Fonti, riscontri d'uso, comandi e limiti: [docs/SKILLS.md](docs/SKILLS.md). Le nuove skill sono rilevate dall'agente dal turno successivo; in questa task gli strumenti sono stati invocati direttamente.

Leggere [AGENTS.md](AGENTS.md), [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md), [architettura](docs/ARCHITECTURE.md) e [motion](docs/MOTION.md). Il Brain Loruni mantiene la memoria tramite MCP. Le vecchie note sulla migrazione Framer sono storico, non l'implementazione di questo nuovo repository.

Pubblico, struttura delle pagine, copy definitivo, portfolio, contatti e hosting restano da definire nel brief del sito. Non sono stati inventati contenuti commerciali.
