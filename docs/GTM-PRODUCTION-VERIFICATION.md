# LORUNI — collaudo e pubblicazione GTM, 8 novembre 2026

## Correzione successiva pubblicata — versione3

**GTM Live3**, LORUNI - Privacy e conservazione cookie - v1.1, pubblicata8novembre2026alle**18:40:24CET**. [Versione](https://tagmanager.google.com/#/versions/accounts/6403291908/containers/285733361/versions/3). Unica modifica nel workspace: parametri del tagGA4, cookie_flags `SameSite=Lax;Secure`, cookie_expires `15552000`, cookie_update `JS - Boolean false`. Gate/bridge/trigger e onceperpage invariati. Prima Preview poi Live,10scenari realiHTTP204 PASS; due cookieSecure/Lax/180giorni, _gaexpiry invariata al reload. [Preview](privacy-audit/2026-11-08-privacy-fix-preview.json), [Live](privacy-audit/2026-11-08-privacy-fix-live.json).

Nella proprietà GA4 disattivati granulari posizione/dispositivo, personalizzazione annunci in tutte307regioni (0consentite); Signals/datiutente restanoOFF. Salvati2mesi eventi/utenti, resetOFF; UI avvisa applicazione dopo24ore. Nessuna eliminazione retroattiva di aggregati attestata. Criteri, fonte ufficiale e procedura in [PRIVACY-OPERATIONS.md](PRIVACY-OPERATIONS.md). Le osservazioni Secureassente/400giorni e307/307 sotto descrivono Live2, non lo stato corrente. Nessuna nuova finalità/servizio: CMP resta revisione2.

## Aggiornamento dopo il push del titolare

Il titolare ha successivamente pubblicato il commit **a2aedcacdf88ff1cf0f6237c4038909e3e00c79a**. Dashboard Vercel: produzione **Ready**, deployment `3mnozhiMAZDDH65u9gK2XHZoWUFz`, progetto loruni-website/Fra Projects. Gli SDK Vercel e la CMP **revisione2 sono quindi online**, non più soltanto locali. L’agente non ha creato commit/push/deploy del sito.

Completata l’abilitazione **Web Analytics on Hobby, Included in your plan**, senza upgrade/acquisti/accettazione di nuovi termini. Il push da solo non aveva abilitato Web Analytics. Speed Insights distribuito con gli SDK e collector funzionante, nessun Plus attivato. Resta aperta la compatibilità contrattuale Hobby/uso commerciale.

**Prove Vercel reali:** [JSON sanitizzato](privacy-audit/2026-11-08-vercel-live.json). Prima visita/rifiuto/solo Marketing: nessuna richiesta Vercel statistica. Statistiche e tutte le categorie: script200, POST `/_vercel/insights/view`200 e POST `/_vercel/speed-insights/vitals`200; ripristino dopo reload, nessun POST successivo alla revoca nella finestra osservata. URL delle pageview e delle metriche senza query/frammenti, percorsi pubblici; nessun cookie aggiuntivo rispetto a CMP/GA4, nessun errore JavaScript. Un solo script per servizio per documento; i successivi caricamenti nel JSON appartengono a Privacy Policy e reload.

Vercel esclude intenzionalmente `navigator.webdriver` e user agent Headless: i primi tentativi automatizzati caricavano correttamente gli script ma non inviavano metriche, e **non sono stati considerati collaudo collector superato**. Per il controllo di rete è stato usato Chromium headed con profilo isolato e classificatore webdriver sostituito **solo nel test**, senza modificare sito, consenso, autenticazione o protezioni. Web Vitals reali, nessun payload di metriche inventato; navigazione Back nello stesso documento per scaricare il buffer attraverso il normale handler popstate del servizio. Una prova diagnostica precedente aveva usato un evento visibility sintetico; non è la prova finale. I mock dei test locali rimangono separati da questi collector reali.

In Chrome Loruni normale collegate anche le pagine con consenso Statistiche. Dashboard osservate: **Web Analytics 1 visitatore/17 pageview**, **Speed Insights 32 eventi**; GA4 Realtime mostra page_view, first_visit e session_start (28 pageview nello snapshot). Sono conteggi aggregati del collaudo con possibili ritardi, non attribuzione certa di ogni singolo hit, utenti reali o benchmark di prestazione. Fonte di ricezione aggiuntiva alle risposte HTTP.

Le ultime rettifiche di testo rimuovono dal codice l’indicazione Vercel “ancora locale/da attivare” e portano la versione delle informative a `2026-11-08.3`; non aggiungono servizi o finalità, quindi CMP resta2. Queste rettifiche/report successivi al push sono modifiche locali da includere nel prossimo rilascio. `approvedForPublication:false` e noindex restano invariati. Le sezioni seguenti conservano la cronologia del primo collaudo e vanno lette con questo aggiornamento.

## Pubblicato in produzione

Su autorizzazione esplicita successiva del titolare, pubblicato **GTM-TDJ3BSZL, versione 2**, nome **LORUNI - Consent Mode v2 + GA4 - v1.0**, l’**8 novembre 2026 alle 13:56:04 CET (12:56:04 UTC)**, ambiente Live. [Versione](https://tagmanager.google.com/#/versions/accounts/6403291908/containers/285733361/versions/2). Dashboard: “La versione2 è disponibile online”. Descrizione identica a quella richiesta. Versione precedente identificata: **1, Empty Container**; nessuna regressione critica osservata che richieda ripristino.

Al momento della pubblicazione GTM il sito era ancora sul deployment `df448ac`, con CMP revisione1: non serviva un deploy per attivare il GTM già predisposto. Successivamente il titolare ha pubblicato `a2aedca`, con CMP revisione2 e SDK Vercel, come verificato sopra. Nessun commit, push o deploy del sito eseguito dall’agente. Versione GTM2 e revisione CMP2 sono due identificativi indipendenti.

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
