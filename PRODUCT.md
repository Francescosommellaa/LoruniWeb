# Loruni

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite, TypeScript, Tailwind CSS, GSAP e Motion, richiesti dall'utente il 2026-11-05. Repository `Francescosommellaa/LoruniWeb`, cartella `A:/LoruniWeb`, pnpm.

Il titolare ha approvato l’hosting statico su Cloudflare Pages il 10 dicembre 2026, senza servizi a pagamento né strumenti statistici Vercel. Per le due build separate e i relativi domini vedi [docs/STUDIO.md](docs/STUDIO.md).

## Product Purpose

Il [sito di LORUNI](https://loruni.it/) e lo [Studio del Design System](https://studio.loruni.it/) sono pubblici e consultabili senza autenticazione.

Il sito presenta il cocktail bar LORUNI. La home (`src/Home.tsx`) è una landing informativa, senza pagamenti, account o prenotazioni online, come confermato dal titolare l’8 novembre 2026. Il sito include le informative Privacy e Cookie e la gestione del consenso. Non introdurre funzionalità ecommerce, form, newsletter o nuovi trattamenti per supposizione.

Lo Studio illustra i fondamenti e i componenti del Design System con guide ed esempi interattivi. La direttiva `noindex` riguarda solo l’indicizzazione. Escludere dai file pubblicati credenziali, procedure interne e note di revisione.

Le decisioni sulla privacy sono in `src/lib/privacy-policy.ts` e `docs/PRIVACY-OPERATIONS.md`. Prima di raccogliere dati, le funzionalità future devono applicare le regole di scadenza e cancellazione. Google Analytics mantiene il consenso esistente. Identità e recapiti del titolare sono confermati e centralizzati in `src/lib/legal-config.ts`. Le condizioni effettive dei fornitori restano distinte dalle decisioni del titolare e dalla pubblicazione tecnica.

## Brand Commitments

Usare i loghi forniti in `Logo/`, senza ridisegnarli, deformarli o sostituirli con testo. Per i formati piccoli di header e footer usare il logotipo senza diciture minute. Riservare il logo completo ai formati grandi, il pittogramma agli usi simbolici e la favicon ICO ufficiale alle schede del browser. Tono scuro su superfici chiare, chiaro su superfici scure.

## Evidence on Hand

Export Figma in `design/design-tokens.tokens.json` e originali in `Logo/` (SVG, PNG per Apple e ICO). Nessun contenuto commerciale è approvato da questa task. La cartella iniziale non conteneva sorgenti del sito precedente.

## Capabilities and Constraints

GSAP per coreografie e scene scroll; Motion per feedback e stato discreto; React per markup e stato. Rispettare la preferenza reduced motion. LoruniBrain è accessibile solo via MCP. I vecchi contratti di migrazione Framer sono storia e non descrivono questo nuovo checkout.

## Open Decisions

Restano da definire nel brief del sito il pubblico di riferimento, gli obiettivi di conversione, l’architettura commerciale delle pagine, i contenuti definitivi e i riferimenti visivi. Non inventare clienti, servizi, recensioni o altri dati per colmare i campi aperti.

Le informative Privacy e Cookie sono pubbliche. La revisione dei trattamenti resta aperta.
