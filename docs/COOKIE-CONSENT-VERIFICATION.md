# Verifica locale del consenso — 2026-11-07

Aggiornamento 2026-11-08: le prove dell’integrazione delle informative e l’audit pubblico corrente sono in [LEGAL-PAGES.md](LEGAL-PAGES.md). Bridge/Consent Mode e revisione 1 sono preservati. L’utente conferma il collaudo Preview GTM successivo a questo rapporto, con pubblicazione separata; non è una nuova attestazione Tag Assistant di questa task.

Ambiente: Windows, Node 24.13.1, pnpm 11.24.0, repository `A:/Loruni`. Browser Chromium tramite ECC Chrome DevTools e motore Playwright già disponibile, senza installazioni nel progetto. Dev Vite `127.0.0.1:5173` con React StrictMode e build preview `127.0.0.1:4173`. Nessuna pubblicazione o modifica GTM remota.

## Controlli ripetibili

`pnpm check` **PASS**: typecheck, lint senza warning, 69 originali/10 output brand, 14 skill con digest, `pnpm consent:check` e build. I comandi richiesti `typecheck`, `lint`, `build` sono stati eseguiti nel check. `git diff --check` PASS.

`pnpm consent:check`: **6/6 test PASS**, nessuna dipendenza aggiunta. Verifica tutte le otto combinazioni della mappatura, blocco di GTM con rifiuto/sole Preferenze, deduplicazione, consenso Marketing ripristinato con GA4 disabilitato, singolo loader, revoca/reload indipendente dal caricamento di GTM, revoca Preferenze prima di GTM, contratto del bridge (API nativa prima di ready; nessun ready in revoca; input malformati negati). Il mock del bridge non sostituisce il runtime sandbox o il scheduler reale GTM.

Build finale: Vite 8.3.6, 2486 moduli, JS 408.34 kB / gzip 139.46 kB, CSS 42.27 kB / gzip 8.15 kB. Nessuna dipendenza o lockfile cambiati; solo script di verifica aggiunto al package manifest.

## Scenari browser eseguiti

| Scenario | Esito e osservazione |
| --- | --- |
| Prima visita | PASS: un banner, cookie consenso assente, default con sei denied + security granted, zero richieste Google/Analytics/pixel. |
| Rifiuta tutti | PASS: solo categoria Necessari salvata, un evento `first`, tutti i facoltativi negati, nessun GTM. |
| Sole Preferenze | PASS in dev/StrictMode: functionality/personalization granted; Analytics/Ads denied; nessun GTM o altra richiesta Google. |
| Sole Statistiche | PASS su build: analytics granted, tutti i consensi Ads e Preferenze denied, un update `first`, un solo script/richiesta GTM. |
| Solo Marketing | PASS su build: tre consensi Ads granted, analytics denied e flag GA4 disabilitato, un solo GTM. Nessun pixel installato dal sito. |
| Accetta tutti | PASS su build: mapping completo, un solo update `first`, un solo GTM. |
| Consenso salvato/reload | PASS con rifiuto e consenso completo/statistico: banner nascosto, un update `restored` per documento, singolo GTM soltanto quando autorizzato. |
| Modifica preferenze | PASS: riapertura footer, scelta separata e salvataggio, provenienza `changed`. Salvataggio invariato/chiusura senza salvare non aggiungono update. |
| Revoca Statistiche | PASS: evento `revoked`/reload_required true, flag GA4 true prima di uscire; nuovo documento negato e senza GTM. |
| Revoca Statistiche e Marketing | PASS anche con GTM precedentemente fallito/offline: reload indipendente dal contenitore, cookie `_ga`, `_ga_*` e `_gcl_au` sintetici rimossi, cookie tecnico di prova e consenso preservati. |
| Revoca in un'altra scheda | PASS su build finale: BroadcastChannel causa reload dell'altra scheda, flag GA4 true prima di uscire, ripristino negato senza GTM e un solo evento. Ripetuto disabilitando BroadcastChannel e attivando il fallback focus tramite evento sintetico. |
| Cookie cancellato/scaduto | PASS: cancellazione e cookie con scadenza browser nel passato fanno riapparire il banner senza GTM. Non è una prova di attesa reale di 182 giorni; durata e SameSite verificati anche nei metadati del browser. |
| Revisione precedente | PASS: cookie sintetico con revision 0 rispetto a 1, richiesta nuova scelta, nessun update/grant/GTM anticipato, cookie Analytics residuo rimosso. |
| GTM irraggiungibile/bloccato | PASS: simulazione offline ha prodotto ERR_INTERNET_DISCONNECTED per il solo GTM; prova aggiuntiva con route abort in Playwright. Scelta salvata e pannello funzionante, nessun retry o update duplicato. |
| StrictMode / chiamate ripetute | PASS in dev: `initializeCookieConsent` richiamato più volte in parallelo conserva un solo root e un solo evento di scelta. Nessun effetto React possiede la CMP. |
| Responsive | PASS: 320×740, 390×844 e 390×900, 810×900, 1440×900. Nessun overflow orizzontale; tre pulsanti del banner interamente visibili, min-height 44 px. Pannello e pulsanti verificati anche a 320/390 px. |
| Tastiera | PASS: ordine primo livello Rifiuta → Personalizza → Accetta; outline visibile, pannello raggiungibile con Invio, Tab da ultimo controllo torna a Chiudi, Escape chiude e ripristina focus a Personalizza/footer. Necessari bloccato; toggle facoltativi con nome accessibile. |
| Reduced motion | PASS con emulazione iniziale e live: durata delle transizioni CMP 0 s in reduce, ripristinata in no-preference, nuovamente 0 s tornando a reduce. Controllo replay della pagina coerente dopo l'aggiornamento React. |
| Console / font | Nessun errore applicativo osservato nelle verifiche finali; Manrope locale e colori correnti applicati. Gli errori di rete deliberati del test offline non sono errori applicativi. |

La prova mobile iniziale ha individuato `grid-auto-flow: column` e min-width ereditati dalla CSS ufficiale: testo/pulsanti tagliati a 320 px. Override reso sufficientemente specifico e corretto; le verifiche finali sopra sono successive alla correzione. Un primo probe del cambio live reduced motion leggeva React prima dell'aggiornamento: sincronizzato sullo stato effettivo, verifica finale PASS.

Screenshot e script browser una tantum in `output/playwright/` (ignorati da Git); i test unitari senza browser in `scripts/check-consent.mjs` sono versionabili. Il wrapper CLI Playwright non era disponibile nella cache npm; per l'emulazione è stato usato il motore già installato, senza riparare cache o aggiungere pacchetti.

## Limiti e prossima verifica

- Il contenitore remoto ha risposto a `gtm.js`; durante i riscontri osservati è stata vista solo questa richiesta Google, senza `gtag/js`, `collect` o cookie GA4 reali. **Non dimostra** che l'intero contenitore sia configurato correttamente o che non abbia tag condizionati da eventi non esercitati. Non è stato ispezionato né modificato in questa task.
- Bridge non ancora installato: nessun `cookie_consent_ready` remoto atteso. Numero effettivo di page_view, consenso aggiuntivo GA4, semantica dell'API nativa e permessi sandbox devono essere verificati dopo la configurazione con Tag Assistant. In locale sono verificati l'emissione singola degli update, il singolo loader e l'assenza di misurazioni prima del consenso negli scenari osservati.
- Non eseguiti: collaudo `loruni.it` in HTTPS, cookie Secure sul dominio/parent `.loruni.it`, tag pubblicitari reali, tutte le versioni/browser, touch fisico, screen reader o certificazione WCAG. Non è una dichiarazione di conformità privacy.
- Cookie di altri domini/HttpOnly, dati già trasmessi, altri storage e servizi futuri richiedono inventario/gestione specifici. BroadcastChannel sincronizza le schede della stessa origine; nei browser senza supporto il controllo avviene su focus/ritorno visibile. Non è una sincronizzazione tra host diversi o dispositivi. Nessuna pretesa di cancellazione retroattiva o di registro server dei consensi.
- Limite dello snapshot 2026-11-07: Privacy/Cookie Policy assenti. Superato dall’implementazione locale del 2026-11-08, ancora in revisione dei dati di trattamento: [LEGAL-PAGES.md](LEGAL-PAGES.md). Nessun deploy/commit/push eseguito da queste task.
# Aggiornamento 8 novembre 2026 — revisione2

Nuovi servizi Vercel autorizzati dal titolare, gated da Statistiche: vedere [PRIVACY-AUDIT.md](PRIVACY-AUDIT.md) e [LEGAL-PAGES.md](LEGAL-PAGES.md) per fatti account, prove correnti e limiti. Le prove storiche seguenti riguardano revisione1 e precedono gli SDK Vercel. Nessuna nuova attestazione di Tag Assistant remoto o ingestione Vercel derivata dai soli test locali.
# Collaudo finale produzione — 8 novembre 2026

GTM Live2 pubblicato; a2aedca distribuito dal titolare con CMP2 e SDK Vercel. Gate Statistiche e collector reali verificati, dashboard con dati; report e limiti in [GTM-PRODUCTION-VERIFICATION.md](GTM-PRODUCTION-VERIFICATION.md). Nessun deploy sito eseguito dall’agente. Le prove storiche sotto restano datate al relativo snapshot.
# Correzione privacy8novembre2026 — GTM Live3

Anteprima e Live: dieci scenari realiGoogleHTTP204 PASS, duecookieSecure/Lax/180giorni, _gaexpiry non estesa al reload; rifiuto/soloMarketing/revoca senzaAnalytics. GA4proprietà ads0/307, granulariOFF, retentioneventi/utenti2mesi/resetOFF salvati. Gate/bridge/revisioneCMP2 invariati. Dopo aggiornamento codice, pnpmcheck include3testprivacy oltre6consenso; browserlocale documenti320/390/810/1440, letturasenzaJS, link, tastiera/focus/reducedmotion/StrictMode e7scenariSDKVercel concollector simulati PASS. Fonti e limiti [PRIVACY-OPERATIONS.md](PRIVACY-OPERATIONS.md). Gli snapshot precedenti conservano il loro stato temporale.
