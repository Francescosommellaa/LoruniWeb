---
name: cloudflare-pages-review
description: Valuta la consegna statica di LoruniWeb su Cloudflare Pages quando cambiano build, route pubbliche, asset, consenso o configurazione Pages. Escludi le normali revisioni React, UI e motion.
---

# Consegna della landing

Individua il confine toccato. Usa `AGENTS.md` per Git e autorizzazioni, `package.json` e `.github/workflows/ci.yml` per versione pnpm, Node 24, installazione frozen, cronologia completa, Contract-First e controllo integrale del candidato. Vite produce `dist`. Non cambiare stack o introdurre SDK di hosting.

- **Documenti e percorsi.** Segui `scripts/build-legal-pages.mjs`, `src/main.tsx` e `docs/LEGAL-PAGES.md`. Preserva HTML e metadati delle due informative agli URL diretti, testo leggibile senza JS o consenso, idratazione, asset e percorso della home. Un fallback generico alla home può occultare una route legale mancante.
- **Rete e privacy.** Per nuovi destinatari o risorse esterne segui `docs/COOKIE-CONSENT.md`, `docs/PRIVACY-OPERATIONS.md` e `src/lib/privacy-policy.ts`. Mantieni default, consenso, revoca e blocco dei caricamenti facoltativi. Una build valida non attesta la configurazione dei fornitori.
- **Pubblicazione.** Solo se autorizzata, associa lo SHA approvato su `main` a build, directory pubblicata e risposte dei percorsi effettivi. Distingui CI, artefatto e comportamento live. Mantieni anteprime automatiche spente, nessuna modifica implicita a DNS, analytics o servizi.

Conserva Pages statico gratuito. Per cambi infrastrutturali consulta i [limiti Pages](https://developers.cloudflare.com/pages/platform/limits/) e la [configurazione di build](https://developers.cloudflare.com/pages/configuration/build-configuration/). Allerta di progetto a 490 build dell’account, includendo tentativi e anteprime pertinenti. Non dedurre la quota dai soli deploy visibili. Niente spese o servizi aggiuntivi senza approvazione.
