# LORUNI — collaudo e pubblicazione GTM, 8 novembre 2026

## Pubblicato in produzione

Su autorizzazione esplicita successiva del titolare, pubblicato **GTM-TDJ3BSZL, versione 2**, nome **LORUNI - Consent Mode v2 + GA4 - v1.0**, l’**8 novembre 2026 alle 13:56:04 CET (12:56:04 UTC)**, ambiente Live. [Versione](https://tagmanager.google.com/#/versions/accounts/6403291908/containers/285733361/versions/2). Dashboard: “La versione2 è disponibile online”. Descrizione identica a quella richiesta. Versione precedente identificata: **1, Empty Container**; nessuna regressione critica osservata che richieda ripristino.

Il sito rimane sul deployment `df448ac`: **nessun commit, push o deploy del sito eseguito**. Non erano indispensabili a far funzionare il GTM predisposto. Le modifiche locali di audit/informative e gli SDK Vercel revisione2 restano da rilasciare separatamente; la CMP pubblica esaminata è revisione1. Non confondere versione GTM2 e revisione CMP2.

## Audit completo del workspace e correzioni

Esportato da UI il workspace prima e dopo le correzioni, senza usare API nascoste o modificare altri contenitori. File di lavoro scaricati non inclusi nei report pubblici; nessun token Preview nei documenti o nel repository. Account Loruni, contenitore loruni.it, publicId controllato.

| Elemento | Configurazione finale verificata |
| --- | --- |
| Tag | Esattamente2: GA4 - Google Analytics - LORUNI e LORUNI - Sincronizza consenso; nessun Ads/Meta |
| GA4 | Tipo attuale `dest_ga`, destinationId G-M783ZW5QCD; `ONCE_PER_LOAD`; solo trigger21, CE - analytics consent ready; consenso aggiuntivo analytics_storage |
| Parametri GA4 | send_page_view → JS - Boolean true; allow_google_signals / allow_ad_personalization_signals → JS - Boolean false. Due funzioni pure `function () { return true; }` / `return false;`, senza accessi a dati o richieste: evitata ambiguità delle precedenti stringhe TEMPLATE “true”/“false”. Compilazione GTM controllata: risultati booleani effettivi |
| Bridge | Tipo custom template18; ONCE_PER_EVENT; trigger19, CE - cookie_consent_update; consenso aggiuntivo NOT_NEEDED |
| Codice bridge | updateConsentState nativo, poi createQueue(dataLayer) → cookie_consent_ready solo se reloadRequired è strettamente false. Categorie con confronto booleano stretto; nessuna misurazione nel bridge |
| Permessi template | Solo access_globals per dataLayer read/write, execute false; access_consent write dei7 stati Google, read false. Nessun fetch, cookie, DOM o altre globali autorizzate nel modello |
| Trigger | Esattamente2 CUSTOM_EVENT: cookie_consent_update e cookie_consent_ready; ready richiede consent_analytics uguale true e consent_reload_required uguale false |
| DLV | Tutte7 presenti e versione2: preferences, analytics, marketing, reload_required, source, revision, sequence. Nessun default permissivo. Più5 variabili integrate già presenti e2 nuove funzioni booleane |
| Destinazione | Impostazioni del contenitore: una destinazione GA4, LORUNI Website, G-M783ZW5QCD; un tag di riferimento. Altro contenitore Untitled rilevato dall’account GA4 non è caricato dal sito nei test |
| Rilevamento automatico | Corretto: history pageview, scroll, outbound, form, video, download tutti false. Erano true nell’esportazione iniziale non pubblicata |
| Dati forniti dagli utenti | Corretto isEnabled:false. Prima: attiva scansione automatica email/telefono/nome/indirizzo; nessuna prova di invio precedente, ma impostazione non necessaria e potenzialmente eccedente. Nessun termine per questa funzione accettato dall’agente |

Nessun tag All Pages/Initialization di misura. Le configurazioni interne Google del tipo di destinazione non sono nuovi tag pubblicitari aggiunti dall’agente. Impostazioni proprietà GA4 (307/307 regioni consentite per personalizzazione e dati granulari attivi) lasciate invariate: restano distinte dai parametri restrittivi del tag e in checklist.

## Ordine e prova del consenso nativo

Il sito accoda gtag(consent,update), poi cookie_consent_update. Non viene assunto un ordinamento nativo del primo comando rispetto all’evento. Il template usa **updateConsentState**, quindi produce ready per l’avvio controllato. In Tag Assistant Preview osservati update → aggiornamento consenso → ready; sul ready analytics_storage Concesso, ad_storage/ad_user_data/ad_personalization Negato con sole Statistiche, functionality/personalization Negato e security Concesso.

Tag Assistant: GA4 attivato1volta, bridge attivato1volta, Console0; scheda Hit inviati mostra Visualizzazione di pagina G-M783ZW5QCD. Questa prova è stata accompagnata da **richieste reali HTTP**, non sostituita dal solo badge del tag. Il ready della coda sandbox non è risultato presente nell’ispezione dell’array pubblico window.dataLayer del test Chromium: l’ordine e il ready sono stati verificati nella timeline nativa Tag Assistant e nei trigger esportati, senza aggiungere un secondo ready dal sito per compensare questa differenza di osservazione.

## Test reali Preview e Live

Chromium con contesti puliti distinti; in Preview richieste del container instradate alla versione QUICK_PREVIEW autorizzata, collector Google reali. Poi ripetizione senza intercettazione/credenziali Preview sul dominio pubblico e container Live. Nessun hit simulato in questa prova. Risultati sanitizzati Live: [misurazione](privacy-audit/2026-11-08-gtm-live.json), [navigazione e multitab](privacy-audit/2026-11-08-live-navigation.json). Il test avvia dati sintetici di visita nella proprietà di produzione autorizzata, senza eventi commerciali o dati personali volontari.

| Scenario | Riscontro Live |
| --- | --- |
| Prima visita | 0 richieste Google/Analytics di misura, nessun cookie, nessun GTM, banner |
| Rifiuto | Solo loruni_consent, 0 pageview/GA4 |
| Solo Marketing | Un gtm.js, nessun GA4/collect/_ga o pixel |
| Solo Statistiche | Un gtm.js; un page_view G-M783ZW5QCD con HTTP204; gcs G101, npa1; cookie GA4 presenti |
| Aggiunta Preferenze a Statistiche | Aggiornamento cambiato, nessuna seconda pageview nello stesso documento |
| Reload autorizzato | Source restored, esattamente una pageview HTTP204 nel nuovo documento |
| Privacy e Cookie con Statistiche salvate | Una pageview HTTP204 per ciascun documento, link e pagine funzionanti |
| Revoca Statistiche | Reload, GA bloccato, cookie _ga rimossi, 0 ulteriori richieste di misura osservate |
| Accetta tutti | Una pageview HTTP204, npa1 anche con Marketing concesso; nessuna integrazione Ads/Meta aggiunta |
| Revoca da altra scheda | Due schede autorizzate, poi revoca nella prima: entrambe ricaricate, ga-disable true e nessun GTM; nessun collect nei5secondi di osservazione dopo revoca, cookie _ga assenti |
| Navigazione senza consenso / rifiuto | Banner→Privacy, footer→Cookie, refresh, Back/Forward, route dirette, apertura preferenze e rifiuto: nessuna richiesta Google/Vercel statistica |
| Mobile pubblico |390px/reduced motion, nessun overflow o errore applicativo nella navigazione legale |

Google può differire l’invio di alcuni hit con cookie già presenti: il primo limite3,5secondi non era sufficiente per il reload. Aumentata l’attesa fino18secondi per la pageview attesa e verificata la risposta HTTP, senza cambiare trigger o generare pageview manuali. Il primo tentativo con attesa breve non è contato come test superato. Nessuna duplicazione è emersa con l’attesa corretta.

Nei payload controllati: destinazione corretta, nessun parametro user_data/email/telefono/User-ID aggiunto; i report conservano solo nomi evento, segnali consenso, stato HTTP e percorso pubblico, senza client/sessionID, cookie values o URL completi con query. Non è una prova esaustiva di qualunque URL arbitrario: evitare dati personali nei percorsi/query e rivedere future route.

## Cookie effettivamente osservati dopo Live

| Nome | Dominio/path | Durata osservata | Flag |
| --- | --- | --- | --- |
| loruni_consent | host-only loruni.it, / |182giorni; 9maggio2027 nella prova |Secure sì, SameSite Lax |
| _ga | .loruni.it, / |Scadenza `2027-12-13T12:56:26.370Z`, circa400giorni dal test; rinnovata al caricamento |Secure **non presente** nella prova, SameSite Lax |
| _ga_M783ZW5QCD | .loruni.it, / |Stessa scadenza iniziale e rinnovo osservato |Secure **non presente** nella prova, SameSite Lax |

400giorni è il riscontro effettivo in Chromium, soggetto ai limiti del browser; non attribuire2anni automaticamente al sito o confonderlo con retention GA4. Inventario e conferma aggiornati nel codice locale. Flag GA4 Secure da valutare esplicitamente in checklist; non dichiarati presenti. Nessun valore cookie riportato.

## Verifiche repository e limiti

`pnpm check` PASS dopo l’integrazione: typecheck, lint, consent:check6test, brand69originali/10output, skill14, build e HTML statici. Chromium locale: pagine320/390/810/1440, HTML/metadati e lettura senza JS, focus trap/ritorno footer/Escape, reduced motion iniziale/live, StrictMode senza duplicazioni, consenso scaduto, sincronizzazione e fallback focus. Gate Vercel testato con SDK ufficiali ma collector simulati: non prova ingestione Vercel.

Le questioni residue non sono state trasformate in difetti del consenso: [POST-LAUNCH-TODO.md](POST-LAUNCH-TODO.md), incluse basi GDPR, DPO applicabile, retention hosting/posta/statistiche Vercel, ruoli/accordi/trasferimenti, compatibilità Hobby con uso commerciale. Informative ancora in verifica, approvedForPublication:false/noindex. Nessuna certificazione legale. Nessun acquisto o campagna, nessun nuovo pixel. Screen reader, touch fisico e altri browser non collaudati.
