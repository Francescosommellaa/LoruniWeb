# Architettura — 2026-11-05

Audit 2026-11-08: pagine legali già pubblicate dal titolare, configurazione ed evidenze centralizzate in legal-config.ts. Nuova richiesta Vercel Web Analytics/Speed Insights implementata localmente in vercel-statistics.ts (SDK ufficiali generici, import dinamici dopo consenso Statistiche, beforeSend, revoca prima del reload); revisione CMP2. Consent Bridge e consent-mode.ts invariati. I riferimenti “nessun servizio Vercel statistico” e “revisione invariata” più sotto descrivono lo snapshot precedente. Stato completo e limiti contrattuali/account in PRIVACY-AUDIT.md; nessun deploy automatico.

Nuovo repository `loruni-website`, Vite + React + TypeScript. Entry `src/main.tsx`, schermata iniziale `src/App.tsx`. `StrictMode` rimane attivo. Tailwind usa il plugin Vite ufficiale e un import CSS v4; nessuna configurazione PostCSS o Tailwind v3 sovrapposta.

`src/components/Brand.tsx` è l'unico selettore degli asset del marchio. `Logo/` conserva gli originali; `scripts/brand-assets.mjs` genera i derivati in `public/brand/` senza cambiare i path SVG. Il manifest `docs/brand-assets.json` conserva mapping e SHA256 degli originali. Le immagini usano dimensioni intrinseche per riservare spazio. Il font Manrope è locale e mantiene la propria licenza nel pacchetto Fontsource.

Nessun router, CMS, backend o hosting scelto in questa inizializzazione. Nessuna dipendenza Framer, Lenis, Three.js o WebGL introdotta preventivamente. La pagina di avvio dimostra l'integrazione richiesta; copy e layout non sono il brief finale del sito.

Consenso aggiunto il 2026-11-07: CookieConsent 3.2.1 inizializzato una volta in main, moduli `src/lib/cookie-consent.ts` e `consent-mode.ts`, CSS ufficiale con override scoped e comando footer. Default Google nell'head; GTM caricato solo dopo consenso Statistiche o Marketing. Nessun GA4 diretto o Meta Pixel. Bridge nativo GTM, configurazione manuale e informative ancora da completare prima del deploy: [COOKIE-CONSENT.md](COOKIE-CONSENT.md).

Aggiornamento 2026-11-08: hosting Vercel confermato, pagine `/privacy-policy` e `/cookie-policy` in `src/pages/legal/`, dati in `src/lib/legal-config.ts`, unico `SiteFooter`. Navigazione nativa per documento, senza router: main seleziona la pagina dal pathname. Il post-build usa Vite e React server già installati per generare i due HTML statici con testo/metadati; il client li idrata, mentre la home mantiene il montaggio precedente. Rewrite Vercel solo sulle route legali, asset invariati. Pagine leggibili senza JS/consenso; CMP non apre automaticamente il banner su queste route. Bridge e revisione invariati. Il precedente “hosting non scelto” era lo stato del bootstrap; contenuti legali ora in revisione, noindex finché le conferme non sono complete. [Contratto e prove correnti](LEGAL-PAGES.md).

Skill locali portabili in `.agents/skills/`, revisioni upstream e hash normalizzati per gli a capo in `.agents/skills.lock.json`. Gli aggiornamenti richiedono lettura delle differenze, verifica delle licenze e nuova sigillatura tramite `node scripts/check-skills.mjs --seal`; il normale `pnpm skills:check` non riscrive nulla.

Node 24 consigliato (`.nvmrc`), minimo 22.12; pnpm fissato nel campo `packageManager`, lockfile versionato. Avvio `pnpm dev`, produzione `pnpm build`, preview `pnpm preview`. La CI ripete `pnpm check` da un'installazione frozen-lockfile.
