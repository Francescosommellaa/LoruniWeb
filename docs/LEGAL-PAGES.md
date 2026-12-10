# Informative Privacy e Cookie — 8 novembre 2026

> **Aggiornamento 10 dicembre 2026 — migrazione hosting.** Il titolare ha scelto Cloudflare Pages statico (piano gratuito) e la rimozione dei servizi Vercel. Il progetto Git è stato creato; build, pubblicazione, DNS, contratti del fornitore e comportamento live sono ancora da verificare. Il candidato rimuove i due SDK Vercel, aggiorna informative e CMP alla revisione 3; Google/GTM e i relativi gate restano invariati. Le evidenze e le impostazioni Vercel riportate di seguito descrivono il precedente hosting, non la nuova produzione. Nessuna approvazione privacy è implicita.

**Aggiornamento corrente2026-11-08.4:** adottate basi e criteri di conservazione in `src/lib/privacy-policy.ts`; DPO/DPIA chiusi per perimetro landing su conferma titolare, MFA confermata. GTM Live3 delle18:40:24CET con Secure/Lax/180giorni e cookie_updatefalse; GA4 personalizzazione0/307, granulariOFF, retention2/2mesi/resetOFF. Link diretti Google/Vercel/Aruba e limiti reali dei fornitori inseriti. Procedura e controlli futuri in [PRIVACY-OPERATIONS.md](PRIVACY-OPERATIONS.md). `approvedForPublication:false`/noindex preservati per verifica sostanziale dei fornitori; partitaIVA/indirizzo locale/telefono pubblico sono soli campi commerciali futuri vuoti. Queste modifiche sono locali; configurazioni GA4/GTM già attive. Le sezioni successive conservano gli snapshot precedenti.

Stato corrente: **pagine pubblicate tecnicamente dal titolare; contenuti ancora incompleti per approvazione definitiva**. Fonti, tabella dei riscontri e percorsi di verifica in [PRIVACY-AUDIT.md](PRIVACY-AUDIT.md); stato tecnico finale e prove in [GTM-PRODUCTION-VERIFICATION.md](GTM-PRODUCTION-VERIFICATION.md); attività aperte in [POST-LAUNCH-TODO.md](POST-LAUNCH-TODO.md).

Il titolare ha distribuito **a2aedca** su Vercel, produzione Ready, con gli SDK ufficiali Web Analytics2.0.1 / Speed Insights2.1.0 e CMP **revisione2**. Su successiva autorizzazione esplicita l’agente ha pubblicato GTM Live **versione2**, l’8 novembre alle **13:56:04 CET**, e abilitato Web Analytics nel piano incluso. Collector Google HTTP204 dopo Statistiche, collector Vercel HTTP200 e ricezione nelle dashboard verificati. Nessun commit, push o deploy del sito eseguito dall’agente; nessun acquisto. Le ultime rettifiche informative `2026-11-08.3` e i report successivi al push restano locali per il prossimo rilascio; non cambiano finalità o revisione CMP.

Statistiche autorizza GA4 e i due servizi Vercel. Prima scelta, rifiuto e solo Marketing non autorizzano queste misurazioni. SDK Vercel inizializzati una volta fuori React, con filtro al momento dell’invio, URL pubblici senza query/frammenti e revoca; nessun nuovo cookie osservato. I test con collector simulati e quelli con collector reali sono distinti nel rapporto, con il limite del classificatore webdriver di Vercel esplicitato.

Configurazione GA4 letta: eventi2mesi, utenti14mesi/reset attivo; Signals e misurazione avanzata off. I parametri pubblicitari del tag sono false, mentre personalizzazione nella proprietà è consentita307/307 e dati granulari attivi: decisione da riconciliare, non dichiarazione di disabilitazione generale. Cookie `_ga` e `_ga_M783ZW5QCD` osservati dopo Live con circa400giorni in Chromium/rinnovo, SameSite Lax e Secure assente. DNS riconducibili ad Aruba, DKIM a1 pubblicato, DMARC p=none; account, inoltri e retention non dedotti dai DNS.

Vercel è sul piano Hobby: compatibilità con uso commerciale, conservazione complessiva e ruoli/accordi/trasferimenti restano da verificare. La finestra Runtime Logs non è retention totale. `approvedForPublication:false`, campi non confermati e noindex restano invariati. Le sezioni storiche seguenti non sostituiscono questi riscontri correnti.

## Snapshot della prima implementazione (precedente all’audit corrente)

Prove ripetute sulla versione locale aggiornata: `pnpm check` PASS; Chromium pagine dirette/refresh/HTML senza JS, footer/banner, Indietro/Avanti/nuova scheda, rifiuto persistente revisione2; responsive320/390/810/1440 senza overflow, focus/tastiera, reduced motion iniziale e live, consenso scaduto, revoca multitab e fallback focus: PASS. Console/errori applicativi assenti nei test. Gate Vercel con SDK ufficiali e script collector simulati: prima visita/rifiuto/Preferenze/Marketing senza script, Statistiche/tutti due script unici, ripristino, filtro URL e percorsi, filtro null all’uscita dopo revoca, revisione1 invalidata: PASS. Collector simulati non dimostrano ingestione reale Vercel; nessun test touch fisico, screen reader o cross-browser.

## Pagine, struttura e configurazione

- `/privacy-policy`: 15 sezioni su titolare, ambito, dati, tecnici/sicurezza, contatti volontari, finalità/basi, statistiche, destinatari, trasferimenti, conservazione, diritti, revoca, richieste, reclamo e aggiornamenti.
- `/cookie-policy`: categorie, inventario con stato di verifica, servizi, scelte, revoca, altre memorie e aggiornamenti. Un cookie potenziale non è presentato come osservato.
- `src/lib/legal-config.ts`: dati confermati del titolare, recapiti, versione/data, campi ancora `null`, stato di revisione, metadati, fonti e inventario. I recapiti sono quelli forniti dall’utente nella task; l’email privacy rimane distinta dall’email personale. Il telefono è indicato come temporaneo. Nessuna società, partita IVA o codice fiscale inserito: l’articolo 13 richiede identità e contatti, non il codice fiscale in questa informativa.
- `src/pages/legal/PrivacyPolicy.tsx` e `CookiePolicy.tsx`: contenuto italiano. `LegalLayout.tsx` e `legal.css`: struttura comune, indice, larghezza controllata, stato di verifica, sezioni e tabella scorrevole accessibile. Il font Manrope e i token esistenti restano invariati.
- `src/components/SiteFooter.tsx`: un solo footer riusato dalla home e dalle due pagine; Privacy Policy, Cookie Policy e pulsante `showCookiePreferences` presenti ovunque.

Le informazioni mancanti sono visibili nelle pagine. `approvedForPublication` resta `false`; `legalPagesAreComplete` richiede anche tutti i campi di conferma. Finché la revisione non è completa, entrambe le pagine emettono `noindex, follow`. Questo limita l’indicizzazione, **non è un controllo di accesso né sostituisce l’informativa completa**. Non rimuovere il messaggio di verifica per simulare una validazione.

File creati: `docs/LEGAL-PAGES.md`, `scripts/build-legal-pages.mjs`, `src/components/SiteFooter.tsx`, `src/lib/legal-config.ts`, `src/lib/legal-metadata.ts`, `src/pages/legal/PrivacyPolicy.tsx`, `src/pages/legal/CookiePolicy.tsx`, `src/pages/legal/LegalLayout.tsx`, `src/pages/legal/legal.css`, `src/pages/legal/render.tsx`, `vercel.json`.

File modificati: `PRODUCT.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/COOKIE-CONSENT.md`, `docs/COOKIE-CONSENT-VERIFICATION.md`, `package.json`, `src/App.css`, `src/App.tsx`, `src/main.tsx`, `src/lib/cookie-consent.ts`, `src/styles/cookie-consent.css`. Gli artefatti in `dist/`, `node_modules/.tmp/` e `output/playwright/` restano ignorati da Git.

## Trattamenti identificati e prove

| Elemento | Fonte e stato | Trattamento descritto |
| --- | --- | --- |
| Hosting/distribuzione Vercel | Utente; `https://loruni.it` HTTP 200, `server: Vercel` e header Vercel | Dati tecnici della connessione per consegnare le risorse; eventuali log/sicurezza da confermare nell’account. Nessuna durata o garanzia contrattuale attribuita automaticamente. |
| CookieConsent 3.2.1 | Dipendenza e sorgenti; browser pubblico | Cookie tecnico locale dopo la scelta, anche di rifiuto. Nessun servizio CMP remoto o registro server introdotto. |
| Google Tag Manager | Sorgenti e una richiesta pubblica a `gtm.js` dopo sole Statistiche | Caricamento condizionato; contenitore GTM-TDJ3BSZL. La sola categoria Marketing non autorizza Analytics. |
| Google Analytics 4 | Predisposto nel codice/documentazione; configurazione e collaudo Preview confermati dall’utente | G-M783ZW5QCD, consentito solo con Statistiche. L’utente conferma Signals e personalizzazione pubblicitaria disabilitati nel primo collaudo. Nell’audit pubblico non osservati `gtag/js`, `collect` o cookie GA4. Pubblicazione GTM separata. |
| Email e telefono | Recapiti confermati dall’utente | Dati comunicati volontariamente per gestire richieste. Provider/inoltri della casella sul dominio, conservazione e basi da confermare; non attribuiti automaticamente al contratto Vercel. |
| Font e loghi | Sorgenti e rete | Risorse locali; nessuna CDN font aggiunta. |
| Ads/Meta/Preferenze | Sorgenti; rete negli scenari osservati | Nessun servizio Ads o Meta installato, nessun pixel visto. Categorie Preferenze e Marketing riservate: il selettore non prova una raccolta. |
| Altri strumenti | Sorgenti e browser | Nessun form, account, newsletter, prenotazione, acquisto o iframe; nessuno script Vercel Analytics/Speed Insights rilevato; localStorage/sessionStorage vuoti nell’audit pubblico. |

L’audit pubblico ha usato un contesto Chromium nuovo, prima senza scelta e poi con sole Statistiche, attendendo le richieste di rete. Prima della scelta: solo risorse di `loruni.it`, nessun cookie. Dopo: un solo GTM e il cookie di scelta. Non è una scansione esaustiva di ogni tag o delle impostazioni server. È stata eseguita una visita di prova con consenso esplicito alle statistiche; non è stato modificato il contenitore.

Il connettore Vercel disponibile non restituisce il progetto nel team accessibile: dettagli dell’account, log, servizi abilitati, contratti e retention non sono stati verificati dal dashboard. La documentazione generica di Vercel non prova impostazioni, accordi o durate del progetto. Nessun tentativo di creare o spostare un progetto è stato effettuato.

## Inventario dei cookie

| Nome | Fornitore/finalità | Categoria e consenso | Durata e provenienza | Evidenza |
| --- | --- | --- | --- | --- |
| `loruni_consent` | LORUNI tramite libreria locale; conserva categorie, revisione, ID della scelta e date | Necessario, non richiede opt-in per questa funzione tecnica | 182 giorni dalla scelta/modifica; cookie host-only, path `/`, SameSite Lax, Secure in HTTPS | Verificato nel sorgente e sul sito pubblico. Non esporre valori/UUID nei report. |
| `_ga` | Google Analytics 4; distingue i browser | Statistiche, consenso richiesto | Effettiva da verificare; potenziale cookie proprietario scritto da Google | Non osservato nell’audit pubblico. |
| `_ga_*` | Google Analytics 4; informazioni di sessione | Statistiche, consenso richiesto | Nome completo, durata e rinnovo da rilevare nella configurazione pubblicata | Non osservato nell’audit pubblico. |

Google documenta un default di due anni per i due cookie GA4, modificabile e soggetto ai limiti del browser. **Non è la durata verificata su loruni.it** e non è stata inserita come durata effettiva. La retention nella proprietà Analytics è distinta dalla scadenza del cookie.

Le regex di pulizia `_gid`, `_gat*` e `_gcl_*` presenti nella CMP sono precauzioni per cookie conosciuti, non evidenza della loro installazione. Non sono stati aggiunti cookie o pixel per completare l’inventario. BroadcastChannel e dataLayer sono meccanismi di comunicazione/memoria della pagina, non nuovi cookie o archivi server dei consensi.

## CookieConsent e routing

`src/lib/cookie-consent.ts` usa `legalLinksHtml` nel footer del primo livello e nella sezione “Informative e diritti” del pannello. I tre pulsanti e le quattro categorie restano presenti. `CONSENT_REVISION` rimane **1**. `src/lib/consent-mode.ts` e `docs/gtm/consent-bridge.js` non sono stati modificati.

Sulle informative `autoShow` è disattivato tramite API ufficiale: il visitatore può leggere senza un banner che sottrae focus o copre il documento. Non viene salvata alcuna scelta per questo motivo. Il pannello resta apribile dal footer e dai comandi interni. Un consenso valido già salvato conserva la sua semantica; la visita a una pagina legale non lo azzera e non lo concede implicitamente.

I link sono normali ancore con navigazione del documento: diretto, refresh, Indietro/Avanti e nuova scheda non richiedono un router aggiuntivo. Ogni documento autorizzato ricrea naturalmente la propria inizializzazione GTM, senza eventi SPA o page_view manuali aggiunti.

`pnpm build` esegue il build Vite e `scripts/build-legal-pages.mjs`. Lo script usa Vite e il renderer React già installati con l’entry **solo build** `src/pages/legal/render.tsx`, scrivendo il modulo temporaneo in `node_modules/.tmp/legal-prerender/` senza cancellazioni ricorsive. Produce:

- `dist/privacy-policy.html`
- `dist/cookie-policy.html`

Entrambi contengono testo, footer, titolo, descrizione, canonical e robots nell’HTML; sono leggibili anche senza JavaScript. Il client esegue `hydrateRoot` sugli HTML legali già popolati; in dev monta normalmente. La home conserva `createRoot`, contenuto e animazione esistenti. Il rendering di build non inizializza la CMP o tag Google e non aggiunge un server al deployment.

`vercel.json` riscrive soltanto i due URL legali, con e senza slash finale, verso i rispettivi HTML. Nessun catch-all intercetta `/assets`, marchi o font. Nella preview Vite sono stati verificati direttamente gli URL senza estensione; i quattro mapping Vercel sono stati controllati contro gli artefatti prodotti. L’esecuzione effettiva sulla piattaforma dopo un nuovo deploy resta da verificare.

## Dati ancora da confermare prima della pubblicazione definitiva

| Campo in `legalConfig` | Conferma necessaria |
| --- | --- |
| DPO/DPIA | Chiuso: titolare conferma non necessari per l’attuale landing. Non è un campo mancante; rivalutazione solo al cambio di perimetro/rischio. |
| `confirmations.technicalLegalBasis` | Base GDPR per funzionamento, gestione della scelta e sicurezza; se si usa il legittimo interesse, specificarlo e valutarlo. Non assumere che il consenso copra tutti i trattamenti. |
| `confirmations.contactLegalBasis` | Base appropriata alle email, telefonate e richieste realmente gestite. |
| `confirmations.hostingRetention` | Tipi di log e tempi/criteri reali per hosting, sicurezza, esportazioni e copie; eventuali Log Drains o servizi aggiuntivi. |
| `confirmations.contactRetention` | Tempi/criteri per messaggi, richieste privacy, eventuali registrazioni o registri delle telefonate. Non si presume che le telefonate siano registrate. |
| `confirmations.analyticsRetention` | Impostazione della proprietà GA4, eventuali esportazioni, report e destinatari. Non ricavabile dalla durata del cookie. |
| `confirmations.providerRoles` | Entità e ruoli contrattuali Vercel/Google/posta/telefonia, accordi applicabili, autorizzati interni ed eventuali ulteriori destinatari. |
| `confirmations.internationalTransfers` | Paesi e flussi effettivi, decisioni/garanzie realmente applicabili e come ottenerne copia. Non affermare SCC o altri meccanismi solo perché compaiono in condizioni generiche. |
| `confirmations.emailProviders` | Provider e inoltri di `ciao@loruni.it`, condizioni applicabili all’uso dei recapiti personali/professionali. |
| `confirmations.analyticsCookieLifetime` | Dopo la pubblicazione GTM: nomi completi, dominio/path, scadenza e rinnovo dei cookie realmente emessi. Aggiornare anche le righe di `cookieInventory`. |
| `approvedForPublication` | Approvazione finale delle informazioni e verifica privacy; non basta sostituire i `null` con testo generico. |

Il titolare, indirizzo e recapiti sono già confermati dall’utente e centralizzati. Non occorre inventare una società o pubblicare il codice fiscale per riempire questi campi. Sono ancora da validare le informazioni di trattamento sopra indicate: impediscono di dichiarare complete le informative, anche se il codice funziona.

## Fonti ufficiali verificate l’8 novembre 2026

- [GDPR, testo italiano EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/ita): art. 13, inclusi interessi legittimi quando invocati, trasferimenti, retention, libertà/obbligo del conferimento e decisioni automatizzate; artt. 12, 15–22 e 77 per richieste e diritti. La pagina conserva le informazioni oggi note e segnala quelle mancanti.
- [Codice Privacy e testo coordinato del Garante](https://www.garanteprivacy.it/codice): quadro italiano, compresa la disciplina dell’accesso/memorizzazione nel terminale dell’art. 122. Non sostituisce la base GDPR degli altri trattamenti.
- [Linee guida cookie 10 giugno 2021](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876) e [FAQ del Garante](https://www.garanteprivacy.it/faq/Cookie): scelte facoltative, informativa e distinzione delle finalità. Per Loruni Analytics resta subordinato al consenso; non viene presunta un’esenzione per statistiche aggregate.
- [Garante: esercizio dei diritti e reclamo](https://www.garanteprivacy.it/home/diritti/come-agire-per-tutelare-i-tuoi-dati-personali).
- [Google: cookie GA4](https://support.google.com/analytics/answer/11397207?hl=it), [privacy](https://policies.google.com/privacy?hl=it), [servizi nei siti partner](https://policies.google.com/technologies/partner-sites?hl=it).
- [Vercel: privacy](https://vercel.com/legal/privacy-notice), [DPA pubblico](https://vercel.com/legal/dpa), [runtime logs](https://vercel.com/docs/logs/runtime): contesto del fornitore, non prova del contratto o della retention del progetto.
- [Vercel: Vite](https://vercel.com/docs/frameworks/frontend/vite) e [rewrites](https://vercel.com/docs/routing/rewrites): artefatti e mapping di hosting.

Il collegamento al testo consolidato Normattiva non era accessibile tramite lo strumento web; per il riferimento italiano sono state consultate le pagine ufficiali del Garante e il relativo testo coordinato. Questa ricerca non è una certificazione di completezza normativa o contrattuale.

## Aggiornare le informative

1. Verificare le impostazioni effettive, documentare la provenienza delle conferme e modificare `legal-config.ts`; i testi sono nei due componenti di pagina.
2. Aggiornare inventario, data/versione e i paragrafi interessati. Non modificare il comportamento dei tag per adattarlo a un’informativa ipotetica.
3. Rieseguire `pnpm check`; verificare HTML generati, navigazione, rete e cookie con profilo pulito, rifiuto e categorie separate.
4. Solo con conferme complete e revisione effettuata impostare `approvedForPublication: true`. La scomparsa del messaggio e di noindex è conseguenza della revisione, non la prova della sua correttezza.
5. Per Ads/Meta o altri servizi nuovi: valutare finalità, basi, ruoli, paesi, durate, dati ed eventi; aggiornare cookie/teardown, attivazione GTM e informative prima di abilitarli. Una modifica sostanziale richiede la valutazione di una nuova scelta e del relativo incremento di `CONSENT_REVISION`. I soli link implementati qui non lo richiedono. La pubblicazione della configurazione GA4 già descritta non è automaticamente un nuovo servizio: verificare che il contenuto del consenso resti corrispondente al trattamento effettivo.

## Verifiche eseguite

- `pnpm typecheck`, `pnpm lint`, `pnpm consent:check`, `pnpm build` e `pnpm check`: PASS. Sei test consenso invariati, 69 originali/10 derivati brand e 14 skill verificati; nessuna dipendenza/lockfile nuovi.
- Browser Chromium su preview build: entrambe HTTP 200, testo/metadati nell’HTML, diretto e refresh; link dal banner, dal pannello e dal footer; Indietro/Avanti e nuova scheda; nessun consenso implicito. Cookie rifiutato persistente byte identico e revisione 1.
- Lettura senza cookie di scelta e senza JavaScript: PASS su entrambe. Il pannello preferenze richiede JavaScript, il documento no.
- Nessuna richiesta a Google, Analytics, Ads o Meta nei percorsi locali di lettura/rifiuto osservati. GTM è stato bloccato anche via route di test per evitare misurazioni incidentali; nessun tentativo di richiesta prima del consenso negli scenari esercitati.
- Responsive 320/390/810/1440, nessun overflow della pagina; tabella confinata allo scorrimento orizzontale e utilizzabile con tastiera. Link sottolineati, footer unico, target footer almeno 44 px. Banner con nuovi link interamente visibile a 320×740.
- Contrasto calcolato dai colori effettivi: testo principale 17,18:1, testo secondario su paper 5,67:1, testo secondario sul footer CMP 5,19:1. Non equivale a una certificazione di accessibilità dell’intero sito.
- Tastiera: skip link, indice, link e focus visibile; pannello con Tab contenuto, Escape e ritorno al pulsante footer. Dev/StrictMode: un solo root CMP e pannello. Nessun errore JavaScript/idrazione osservato nella prova finale.
- Screenshot e script una tantum, senza suite/dipendenza frontend aggiunta, in `output/playwright/` ignorato da Git.

Non sono prove di touch fisico, screen reader, tutti i browser, revisione legale, impostazioni remote GA4/Vercel o esecuzione delle nuove route su Vercel. Il collaudo GTM/Tag Assistant già svolto è una conferma dell’utente: non è stato ripetuto né modificato da questa task. La pubblicazione GTM rimane separata.

## Deployment Vercel: procedura manuale, non eseguita

1. Completare la checklist e la revisione privacy. Confermare nel proprio account quale progetto possiede `loruni.it`: il connettore di questa sessione non lo espone.
2. Verificare impostazioni del progetto esistente: framework Vite, root della repository website, Node 24, install `pnpm install --frozen-lockfile`, build **`pnpm build`**, output **`dist`**. Non usare il solo `vite build`: salterebbe gli HTML legali. Conservare `vercel.json` nella root.
3. Eseguire da `A:/LoruniWeb` `pnpm check` e `pnpm preview`. Verificare `/privacy-policy` e `/cookie-policy` oltre alla home e agli asset.
4. Creare prima un deployment Preview del progetto esistente. Se si usa la CLI già installata/autenticata, collegare consapevolmente la directory al progetto corretto con `vercel link`, poi `vercel` per la Preview. Nessuno di questi comandi è stato lanciato qui. In alternativa usare il flusso Git/Preview del progetto; un push su `main` potrebbe pubblicare automaticamente, quindi non usarlo come prova innocua.
5. Sulla Preview aprire direttamente le due route e quelle con slash, fare refresh, nuova scheda e Indietro/Avanti. Controllare status 200, testo anche senza JS, asset, metadata, footer/banner, rifiuto e rete. Non dichiarare la prova di produzione sulla base della sola preview locale.
6. Solo dopo approvazione pubblicare/promuovere il deployment verificato; se si usa la CLI, `vercel --prod` è l’azione di produzione da eseguire esplicitamente. Ripetere i controlli su `https://loruni.it/privacy-policy` e `/cookie-policy` in HTTPS.
7. Pubblicare GTM separatamente quando deciso dal titolare, quindi ripetere Tag Assistant e audit cookie/rete, aggiornando l’inventario con le durate realmente osservate. Le presenti modifiche non pubblicano né riconfigurano GTM.
