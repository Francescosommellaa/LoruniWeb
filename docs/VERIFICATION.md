# Verifica del bootstrap — 2026-11-05

Repository privata: https://github.com/Francescosommellaa/loruni-website, branch `main`. Il vecchio collegamento locale non conteneva più una repository Git valida; il nuovo Git è stato inizializzato senza ereditare storia o remote precedenti. Il vecchio repository remoto `Francescosommellaa/Loruni` risulta assente dall'elenco dell'account e restituisce HTTP 404 con API autenticata e accesso web. Il primo tentativo di cancellazione via CLI era stato rifiutato per assenza di `delete_repo`; la successiva verifica dopo l'intervento dell'utente ne conferma l'assenza, senza attribuire alla CLI una cancellazione non riuscita.

## Esiti

- `pnpm check`: PASS (TypeScript strict, lint senza warning, 69 originali brand e derivati, 14 skill, build).
- `pnpm audit --prod`: nessuna vulnerabilità nota rilevata.
- Snapshot esportato con `git archive`: `brand:check` e `skills:check` passano sui contenuti versionati, indipendentemente dai file locali ignorati.
- [GitHub Actions Quality su 993a87e](https://github.com/Francescosommellaa/loruni-website/actions/runs/42013000411): PASS su Linux, installazione frozen-lockfile e `pnpm check`.
- Chromium: 320×740, 390×844, 810×1080 e 1440×900, nessun overflow orizzontale, loghi e font caricati, utility Tailwind effettivamente applicate.
- Tastiera: Tab al salta-contenuto, Enter al main, Tab al replay e attivazione.
- Replay normale e rapido; cambio live reduced motion e caricamento già ridotto: stato statico leggibile e controllo aggiornato.
- Sei SVG (tre forme × due toni): HTTP 200, path entro il viewBox e nessun ritaglio del disegno; gli originali restano invariati.
- Nessun errore console/JavaScript osservato durante il passaggio browser finale. Impeccable detect sui target UI: `[]`.

Risultati sintetici in `docs/verification.json`. Screenshot locali ignorati in `output/playwright/desktop.png` e `mobile.png`. Il primo strumento browser ha letto correttamente layout e asset ma non ha consentito l'export dei capture; il passaggio finale è stato eseguito con Playwright CLI, senza introdurre una suite frontend.

La build del runtime verificato produce JS 380.80 kB (gzip 127.94 kB), CSS 7.79 kB (gzip 2.70 kB), font 24.83 kB. Sono dimensioni del bootstrap, non un budget definitivo per il sito completo.

## Limiti

Emulazione browser, non touch fisico, screen reader o verifica multi-browser. Nessun sito marketing completo, contenuto commerciale, CMS o deploy realizzato. Il brief finale resta aperto. Il detector Impeccable e le indicazioni delle skill non certificano usabilità o accessibilità completa. Il rubric browser completo di Taste non è stato eseguito.
