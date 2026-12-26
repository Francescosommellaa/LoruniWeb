# Loruni

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, Vite, TypeScript, Tailwind CSS, GSAP e Motion, richiesti dall'utente il 2026-11-05. Repository privata `Francescosommellaa/LoruniWeb`, cartella `A:/LoruniWeb`, pnpm.

## Product Purpose

LORUNI è un cocktail bar. Il sito previsto è una landing informativa, senza pagamenti, account o prenotazioni online, come confermato dal titolare l’8 novembre 2026. La home corrente è la landing locale in `src/Home.tsx`; Privacy/Cookie Policy e consenso sono già implementati. Non introdurre funzionalità ecommerce, form, newsletter o nuovi trattamenti per supposizione.

Le decisioni privacy proporzionate sono in `src/lib/privacy-policy.ts` e `docs/PRIVACY-OPERATIONS.md`: le funzionalità future devono applicare scadenza/cancellazione prima di raccogliere dati. Le condizioni effettive dei fornitori restano distinte dalle decisioni del titolare e dalla pubblicazione tecnica.

## Brand Commitments

Usare i loghi forniti in `Logo/`, senza ridisegnarli, deformarli o sostituirli con testo. Per i formati piccoli di header e footer usare il logotipo senza diciture minute. Riservare il logo completo ai formati grandi, il pittogramma agli usi simbolici e la favicon ICO ufficiale alle schede del browser. Tono scuro su superfici chiare, chiaro su superfici scure.

## Evidence on Hand

Export Figma in `design/design-tokens.tokens.json` e originali in `Logo/` (SVG, PNG per Apple e ICO). Nessun contenuto commerciale è approvato da questa task. La cartella iniziale non conteneva sorgenti del sito precedente.

## Capabilities and Constraints

GSAP per coreografie e scene scroll; Motion per feedback e stato discreto; React per markup e stato. Rispettare la preferenza reduced motion. LoruniBrain è accessibile solo via MCP. I vecchi contratti di migrazione Framer sono storia e non descrivono questo nuovo checkout.

## Open Decisions

Pubblico principale, obiettivi di conversione, architettura commerciale delle pagine, contenuti definitivi e riferimenti visivi da definire nel brief del sito. Hosting statico Cloudflare Pages approvato dal titolare il 2026-12-10, senza servizi a pagamento né strumenti statistici Vercel; Google Analytics mantiene il consenso esistente; identità e recapiti del titolare confermati nella task informative e centralizzati in `src/lib/legal-config.ts`. Privacy/Cookie Policy implementate, ancora in revisione dei trattamenti prima della pubblicazione definitiva. Non inventare clienti, servizi, recensioni o altri dati per colmare i campi aperti.
