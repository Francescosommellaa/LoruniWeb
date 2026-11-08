# Audit privacy LORUNI — 8 novembre 2026

**Stato successivo:** correzione GTMLive3 pubblicataalle18:40:24CET, cookieSecure/Lax/180giorni/no rinnovo_ga; GA4 ads0/307, granulariOFF, retention2/2mesi/resetOFF. Basi e criteri propri adottati su richiesta del titolare; conferme DPO/DPIA non necessari e MFA registrate, non più mancanti. [PRIVACY-OPERATIONS.md](PRIVACY-OPERATIONS.md) contiene decisioni, fonti e limiti; [POST-LAUNCH-TODO.md](POST-LAUNCH-TODO.md) è la checklist corrente. Le tabelle storiche seguenti non sono nuovi adempimenti richiesti. Non è stato attestato un DPA/garanzia non verificato e il limite Hobby rimane aperto.

**Aggiornamento finale:** su successiva autorizzazione pubblicato GTM Live2; il titolare ha poi distribuito a2aedca con SDK Vercel e CMP2. Web Analytics abilitato dall’agente nel piano incluso, entrambi i collector reali HTTP200 e dashboard con dati, gate/revoca verificati. Stato corrente, correzioni e prove in [GTM-PRODUCTION-VERIFICATION.md](GTM-PRODUCTION-VERIFICATION.md), attività legali/contrattuali in [POST-LAUNCH-TODO.md](POST-LAUNCH-TODO.md). Le sezioni read-only seguenti sono l’audit cronologico precedente e non lo stato di pubblicazione attuale.

Stato: **informative aggiornate, ancora incomplete per approvazione definitiva**. Base locale e produzione esaminata: `df448ac19ac085d353180931b5a8a056c6bf4ef0`, progetto Vercel `loruni-website`, team Fra Projects. Nessun deploy, commit, push, modifica GTM/GA4 o impostazione Vercel eseguiti. Identità e contatti del titolare restano quelli confermati in `src/lib/legal-config.ts`, senza duplicare qui dati personali.

La richiesta successiva del titolare aggiunge Web Analytics e Speed Insights: implementati **localmente**, dopo consenso Statistiche. Non confondere il nuovo codice con il deployment sottoposto ad audit. Revisione CMP **2**, perché cambiano i servizi; non per la sola modifica dei link. `approvedForPublication:false` e `noindex, follow` conservati.

## Metodo e fonti delle prove

- Repository, dipendenze, HTML, moduli consenso, routing e build statici.
- Produzione in Chromium 156.0.8078.4, contesti isolati; acquisizione iniziata `2026-11-08T12:15:59.487Z`, finestra di 3 secondi per scenario. Dati sanitizzati: [risultati](privacy-audit/2026-11-08-production.json). Nessun valore cookie, identificatore visitatore, query string o contenuto delle comunicazioni nel rapporto.
- Account GA4 e dashboard Vercel dal profilo Chrome **Loruni**, sola lettura. La prima sessione Personale non era pertinente ed è stata esclusa dalle conclusioni account.
- DNS pubblici MX/TXT/PTR; nessun messaggio, credenziale o variabile segreta consultato.
- Documentazione ufficiale verificata in data audit. Una fonte pubblica non dimostra accettazione di un contratto o configurazione del singolo account.

## Riscontri successivi alla pubblicazione

| Informazione | Valore / riscontro | Fonte | Stato | Modifica eseguita | Azione residua |
| --- | --- | --- | --- | --- | --- |
| Deployment corrente | a2aedca, produzione Ready; CMP2 e SDK Vercel online | Dashboard Vercel e browser pubblico, 8 novembre 2026 | verificato | legalAudit.hosting aggiornato, informative versione2026-11-08.3 | Pubblicare nel prossimo rilascio le sole rettifiche locali successive al push del titolare |
| GTM Live | Versione2, LORUNI - Consent Mode v2 + GA4 - v1.0, 13:56:04 CET | UI Versioni, Tag Assistant e collector Google reali | verificato | Pubblicato su autorizzazione, dettagli nel rapporto tecnico | Ripetere collaudo se cambiano tag, destinazioni o consensi |
| Dati automatici / parametri GA4 nel contenitore | Raccolta automatica dati utente e sei rilevamenti eventi disabilitati; send_page_view true, allow_* false con valori booleani | Export workspace e configurazione pubblicata | verificato | Corrette impostazioni prima di Live | Impostazioni pubblicitarie della proprietà ancora da riconciliare |
| Cookie GA4 dopo Live | _ga e _ga_M783ZW5QCD, .loruni.it, /, circa400giorni in Chromium, Lax, Secure assente | Browser pulito, rete reale Live; JSON sanitizzato | verificato | Inventario e analyticsCookieLifetime compilati | Valutare flag Secure e ricontrollare dopo modifiche, senza generalizzare la durata ad altri browser |
| Vercel statistiche | Web Analytics incluso abilitato; script e POST view/vitals HTTP200 dopo Statistiche, dashboard con dati | Dashboard progetto e prova Chromium headed con limite webdriver documentato | verificato | Integrazione gated distribuita dal titolare; stato attivo nelle informative locali | Retention, ruoli/accordi e compatibilità Hobby ancora aperti |
| Collaudo dopo a2aedca | Dieci scenari GA4 Live, navigazione/mobile e revoca multitab PASS | JSON misurazione e navigazione aggiornati alle17:10UTC dell’8 novembre | verificato | Ripetizione sul deployment effettivo con CMP2, nessun doppio page_view osservato | Nessuna certificazione per ogni possibile browser, URL o condizione di rete |

## Registro storico dei riscontri prima di Live

| Informazione | Valore / riscontro | Fonte | Stato | Modifica eseguita | Azione residua |
| --- | --- | --- | --- | --- | --- |
| Titolare e contatti | Configurazione esistente confermata dal titolare | Conversazione e legal-config | dichiarato dal titolare | Nessuna alterazione identificativa | Confermare DPO applicabile/non nominato, senza presumerne obbligo |
| Hosting e produzione | Fra Projects, Hobby, loruni-website; READY, Production Current, SHA df448ac | Vercel Overview / Deployment Details | verificato | Evidenza centralizzata e report | Verifica compatibilità contrattuale commerciale |
| Risorse distribuite | Resources mostra 16 asset statici; nessuna sezione Functions; invocazioni 0 nel periodo visibile | Vercel Resources / Overview | verificato | Descrizione hosting precisata | Non equivale ad audit di ogni servizio interno Vercel |
| Web Analytics / Speed Insights sul deployment auditato | Entrambi Not Enabled; Speed Insights Get Started / nessun evento | Vercel Deployment Details | verificato | Distinti dai nuovi SDK locali | Abilitazione e nuovo deploy manuali separati |
| Drains | Get started, Add Drain disabilitato, upgrade Pro richiesto; nessun drain elencato | Project Settings → Drains | verificato | Report | Non inferire log retention da questa schermata |
| Runtime Logs | Nessun Runtime Log negli ultimi 30 minuti visualizzati | Project Logs | verificato | Report | Non è prova di assenza di tutti i log della piattaforma |
| Consultazione Runtime Logs Hobby | 1 ora documentata | [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime) | verificato | Chiarita la distinzione in Privacy Policy | Conservazione complessiva, copie e registri restano da confermare |
| Protezioni | Require Log In, Standard Protection; Protected Sourcemaps attivo; nessun link condiviso attivo elencato; firewall Active nell’Overview | Deployment Protection / Overview | verificato | Report | Nessuna modifica; il dominio pubblico rimane accessibile, non estendere Standard Protection a tutta la produzione |
| Integrazioni / storage | Vista integrazioni elenca Prisma Postgres a livello di team; Project Storage propone Connect to a Database e risorse da collegare | Project Integrations / Storage | verificato | Nessuna attribuzione di database al sito | Nessuna prova che Prisma o altre risorse del team trattino i visitatori LORUNI; non consultate |
| Preferenze dati Vercel | Improve models with this project’s data selezionato | Settings → General → Data Preferences | verificato | Solo report | Valutare con il titolare la preferenza relativa a codice/chat; non prova che dati dei visitatori siano inviati a modelli AI |
| API Vercel | get_project e get_deployment 404; list_projects vuoto; list_drains 404 nel contesto connettore fra-project | Connettore Vercel | verificato | Limiti registrati | Dashboard successivamente accessibile: i 404 non provano assenza del progetto o dei drain |
| GA4 proprietà/stream | LORUNI — Website, https://loruni.it, G-M783ZW5QCD | GA4 Stream di dati | verificato | Configurazione documentata | Pubblicazione GTM resta separata |
| Conservazione GA4 | Eventi 2 mesi; utenti 14 mesi; reset nuova attività attivo | Amministrazione → Raccolta e modifica dei dati → Conservazione dei dati | verificato | Campo analyticsRetention compilato con limiti | Verificare eventuali esportazioni; non applicare a tutti i report aggregati |
| Google Signals | Non attivo, pulsante Attiva | Raccolta dei dati | verificato | Rimossa la sola attribuzione al collaudo | Ricontrollare a ogni cambio configurazione |
| Dati forniti dagli utenti | Funzione propone Attiva; nessun User-ID nel codice del sito | Raccolta dei dati / repository | verificato | Report | Non attivata |
| Posizione e dispositivo granulari | Raccolta attiva | Raccolta dei dati | verificato | Descrizione corretta | Valutare adeguatezza/minimizzazione, nessun toggle modificato |
| Personalizzazione annunci proprietà | Consentita in 307/307 regioni | Raccolta dei dati → Impostazioni avanzate | verificato | Corretta precedente descrizione generalizzata “disabilitata” | Riconciliare con parametri tag del collaudo e scelta privacy prima di GTM definitivo |
| Parametri pubblicitari del tag | Dichiarati disattivati nel primo collaudo | Titolare | dichiarato dal titolare | Distinti dalle impostazioni proprietà | Rileggere il tag effettivamente pubblicato e Tag Assistant |
| Misurazione avanzata | Switch non attivo; visualizzazioni pagina restano indicate | Dettagli stream web | verificato | Informative e report | Nessuna conclusione di blocco totale delle pageview da questo switch |
| Oscuramento dati stream | Email attiva, chiavi parametri query inattive | Dettagli stream web | verificato | Report | Evitare comunque dati personali negli URL; non affidarsi al solo oscuramento |
| Collegamenti Ads | Completate 0, richieste 0 | Collegamenti Google Ads | verificato | Informativa e report | Altri prodotti non tutti ispezionati: checklist sotto |
| Destinazioni/tag | 0 tag del sito collegati nella scheda stream; aprendo impostazioni avviso di più tag/contenitori; elenco Untitled tag e loruni.it. Untitled tag apre GTM-M6R8CB83 | Stream → Configura impostazioni del tag | verificato | Registrata discrepanza, nessuna modifica | Audit destinazioni e cookie per entrambi i tag, senza confondere con il contenitore sito GTM-TDJ3BSZL; non aggiunto né rimosso alcun tag |
| Cookie GA4 effettivi | Nessuno osservato nelle sei prove pubbliche; solo gtm.js dopo consenso | Chromium produzione | verificato | Rimangono potenziali _ga e _ga_* | Rilevare nome completo, dominio e scadenza dopo pubblicazione GTM |
| Ads e Meta | Nessun pixel/tag nel repository o richieste nelle prove; dichiarati futuri | Codice, rete, titolare | verificato | Nessun servizio pubblicitario presentato come attivo | Nuovo audit, informativa e revisione prima dell’aggiunta |
| MX / provider dominio | MX10 mx.loruni.it; PTR degli IP MX riconducibili a mxd*.aruba.it | DNS pubblici | verificato | Informazioni tecniche email aggiunte | Contratto, account, inoltri, accessi e localizzazione da confermare |
| SPF | v=spf1 include:_spf.aruba.it ~all | DNS TXT | verificato | Report | Softfail, non hardfail; non prova consegna o conservazione |
| DKIM | a1._domainkey.loruni.it pubblica record DKIM RSA | DNS + [guida Aruba](https://guide.aruba.it/hosting-e-domini/email/gestione-email/sicurezza-e-storico-accessi/usare-dkim) | verificato | Report senza chiave pubblica | Non prova firma/alignment dei messaggi effettivi; mancato riscontro su altri selettori non implica assenza DKIM |
| DMARC | p=none; adkim=r; aspf=r | DNS TXT _dmarc | verificato | Report | Politica di monitoraggio, non quarantena/rifiuto; nessuna modifica |
| Email e telefono | Recapiti già confermati; Gmail riconoscibile dal dominio del recapito | Titolare / configurazione | dichiarato dal titolare | Identità invariata | Definire retention, inoltri, provider telefonico, ruoli e accordi |

## Cookie, storage e richieste: produzione prima delle modifiche

| Scenario | Cookie | Storage | Google / richieste esterne | Esito |
| --- | --- | --- | --- | --- |
| Prima visita | Nessuno | localStorage e sessionStorage vuoti | Nessuna | Banner visibile, GA disabilitato |
| Rifiuto | Solo loruni_consent | Vuoti | Nessuna | Nessun GTM |
| Sole Statistiche | Solo loruni_consent | Vuoti | Un gtm.js, HTTP200 | GA4/collect non osservati |
| Reload Statistiche salvate | Stesso cookie, stessa scadenza | Vuoti | Un gtm.js | Un cookie_consent_update source restored |
| Revoca Statistiche | Solo loruni_consent aggiornato | Vuoti | Nessuna dopo reload | Reload osservato; GA disabilitato. Snapshot successivo al reload non cattura l’evento uscente revoked |
| Tutte le categorie | Solo loruni_consent | Vuoti | Un gtm.js | Nessun GA4/Ads/Meta osservato |

`loruni_consent`: host-only `loruni.it`, Path `/`, Secure sì, SameSite Lax, HttpOnly no (gestito dalla CMP JavaScript). Durata osservata 182 giorni. Scadenze effettive nel JSON: dal `2027-05-09T12:16:07Z` per il rifiuto al `2027-05-09T12:16:22Z` per accetta tutti; il reload conserva la scadenza precedente. L’inventario nel codice non contiene valori dei cookie. `_ga`/`_ga_*` restano **potenziali**, durata effettiva non assegnata.

Entrambe le informative in produzione: HTTP200, HTML statico leggibile anche con JavaScript disattivato, titolo e canonical corretti, noindex conservato. www reindirizza a loruni.it. Nessun errore JavaScript nelle sei prove. Finestra breve e percorsi limitati: non è una certificazione di tutti i tag o browser. La proprietà GA4 mostra traffico nelle ultime48ore; questo è compatibile con il precedente collaudo Preview, non dimostra che il contenitore definitivo sia pubblicato.

## Nuova integrazione Vercel, locale

Dipendenze ufficiali fissate: `@vercel/analytics@2.0.1`, `@vercel/speed-insights@2.1.0`. API generiche `inject` e `injectSpeedInsights`, senza componenti duplicati o dipendenze da Next.js.

1. Callback CMP con stato caricato → gate Vercel sincrono → sincronizzazione Google esistente. Nessuna lettura anticipata di acceptedCategory.
2. Solo Statistiche e build produzione: import dinamici dei due SDK e una sola inizializzazione per documento. In dev gli SDK non sono caricati. Nessuno script remoto prima della scelta; nessuna CDN di sviluppo.
3. Script relativi `/_vercel/insights/script.js` e `/_vercel/speed-insights/script.js`, percorsi supportati Vercel. Nessun proxy o endpoint server aggiunto. Nessun evento personalizzato, `track`, pixel o GA4 diretto.
4. `beforeSend` controlla ancora consenso valido e categoria a ogni invio. Consente solo `/`, `/privacy-policy`, `/cookie-policy`, normalizza alias `.html` e slash; rimuove query e hash. Speed Insights sostituisce anche route con percorso pubblico. Referrer e attributi di prestazione gestiti dal fornitore non sono tutti esposti da questa API: vanno verificati sul traffico reale prima del deploy definitivo. Non promettere l’assenza assoluta di dati personali da ogni metadato.
5. Revoca: gate falso prima del bridge; i successivi eventi sono scartati. Ricaricamento già previsto dopo avvio GTM, che accompagna ogni consenso Statistiche. Il filtro rimane falso anche durante gli eventi di uscita; non basta rimuovere uno script già eseguito. Sync tra schede blocca il gate prima del reload.
6. Nuova revisione2: consenso revisione1 invalido, nessun caricamento facoltativo finché non viene espressa una nuova scelta. Nessun cambiamento in consent-mode.ts o bridge remoto. Gli eventi Google restano update accodato → cookie_consent_update; il bridge GTM deve applicare updateConsentState prima di cookie_consent_ready. Vercel non usa questi eventi per l’attivazione né genera pageview GA4.

I servizi sono documentati da Vercel come senza cookie. Questo non elimina i dati di richiesta ricevuti dall’infrastruttura e non è un’attestazione legale; per scelta implementativa entrambi richiedono Statistiche. Solo i visitatori consenzienti sono rappresentati; attivazione tardiva può limitare metriche di caricamento. Campionamento Speed1, niente soft navigation aggiuntiva (le pagine usano navigazione nativa).

## Valutazioni giuridiche proposte, da approvare

Questa tabella è una valutazione da verificare con il titolare, **non un fatto tecnico o un’approvazione**. I campi pubblici mancanti rimangono espliciti.

| Trattamento / dati | Finalità | Base candidata e giustificazione | Fornitore / ruolo | Conservazione, trasferimenti e diritti |
| --- | --- | --- | --- | --- |
| Consegna pagine, IP e metadati richiesta, sicurezza | Erogazione e protezione del sito | Art6(1)f: interesse specifico a consegnare/proteggere il servizio, da documentare con necessità, minimizzazione e bilanciamento; non consenso universale | Vercel; ruolo contrattuale Hobby da accertare | Periodi log/copie e garanzie internazionali da accertare; accesso/rettifica/cancellazione/limitazione/opposizione nei presupposti |
| Scelta CMP, categorie/revisione/date | Ricordare e rispettare la scelta | Esenzione consenso per cookie strettamente necessario; base GDPR e obblighi di accountability da valutare separatamente (non confondere art122 e art6) | CMP locale, titolare; nessun registro server introdotto | 182 giorni nel browser; revoca e cancellazione tecnica, nessun server CMP remoto |
| Google Analytics, visite/sessioni/identificativi | Statistiche facoltative | Art6(1)a, scelta Statistiche revocabile | Google; entità/ruoli/condizioni account da provare | Impostazioni account sopra, cookie ancora da osservare; trasferimenti/garanzie da accertare; revoca, accesso e altri diritti applicabili |
| Web Analytics e Speed Insights, pagine/metadati/metriche | Visite e prestazioni | Scelta implementativa opt-in Statistiche, art6(1)a ove il trattamento coinvolga dati personali; non presumere esenzione da “senza cookie” | Vercel; contratto/ruolo Hobby da verificare | Conservazione non dedotta dalla reporting window; revoca interrompe futuro, non cancella dati già ricevuti |
| Email/telefono volontari, recapiti/contenuti | Rispondere alle richieste | Art6(1)b solo per effettive richieste precontrattuali; art6(1)f candidato per normale corrispondenza con bilanciamento; art6(1)c per riscontri privacy dovuti per legge. Non consenso per qualsiasi contatto | Infrastruttura Aruba desunta; Gmail; operatore telefonico da confermare; ruoli/accordi non provati | Criteri da definire per tipo di richiesta, copie/inoltri; paesi e garanzie da confermare; diritti artt15–22 secondo applicabilità |

Art13: identità/contatti titolare presenti, DPO solo se applicabile; mancano basi/interessi tecnici e contatti definitivi, destinatari/ruoli contrattuali completi, trasferimenti e copia garanzie, alcuni periodi/criteri. Informati diritti, revoca senza effetti retroattivi, reclamo Garante, facoltatività e conseguenze, assenza di processi art22 previsti nel sito. Non si attestano assenza DPO obbligatorio, accordi accettati, SCC o adeguatezza specifiche.

## Questioni contrattuali Vercel e Google

- [Hobby](https://vercel.com/docs/plans/hobby) e [Terms §4](https://vercel.com/legal/terms) riservano Hobby a uso personale/non commerciale. LORUNI è un progetto commerciale: **verifica contrattuale necessaria prima dell’uso definitivo**, senza acquistare o cambiare piano automaticamente.
- [DPA Vercel](https://vercel.com/legal/dpa), versione17marzo2026 efficace31marzo, §1 e §4 circoscrivono l’ambito indicato di trattamento come processor ai piani Enterprise/Pro. Non attribuire automaticamente questo accordo o ruolo al piano Hobby. Chiedere prova dell’accordo applicabile al proprio account/piano e relativi paesi, subresponsabili e trasferimenti. [Privacy Vercel](https://vercel.com/legal/privacy-notice) e [Trust Center](https://security.vercel.com/) sono fonti pubbliche, non prova di accettazione; lista applicabile e garanzie non confermate.
- Finestra reporting Web Analytics Hobby documentata1mese; quota50.000eventi/mese, raccolta sospesa al superamento secondo condizioni [pricing](https://vercel.com/docs/analytics/limits-and-pricing). Non equivale a durata complessiva della conservazione. Nessun add-on Plus o upgrade acquistato.
- [Termini Google sul trattamento](https://business.safety.google/adsprocessorterms/) e [privacy](https://policies.google.com/privacy?hl=it): verificare entità e accettazione effettive. Il titolo “Ads” del documento non prova che Google Ads sia installato. Non riportare vecchie liste di subresponsabili come attuali.
- Google ha aggiornato nel2026 il rapporto tra Signals e pubblicità: Signals spento non sostituisce Consent Mode né verifica tag/collegamenti. [Aggiornamento ufficiale](https://support.google.com/analytics/answer/17016975?hl=en).

## Checklist account residua, senza modifiche automatiche

**Google Analytics, proprietà LORUNI — Website**

1. Amministrazione → Raccolta e modifica dei dati → Conservazione dei dati: riconfermare eventi2mesi, utenti14mesi, reset attivo e decidere se sono adeguati; nessuna modifica eseguita nell’audit.
2. Raccolta dei dati → impostazioni avanzate personalizzazione annunci: risolvere 307/307 regioni consentite rispetto al collaudo restrittivo; valutare raccolta granulare posizione/dispositivo. Signals e dati forniti dagli utenti risultano non attivi.
3. Stream di dati → LORUNI Website → Configura le impostazioni del tag: risolvere avviso di più tag/contenitori, ispezionare **sia Untitled tag sia loruni.it**. Impostazioni/Amministrazione del tag → Gestisci destinazioni: elencare quelle realmente applicabili. Non rimuovere o pubblicare tag durante l’audit.
4. Nelle impostazioni tag → Mostra tutto → Sostituisci impostazioni cookie: annotare scadenza e rinnovo; controllare anche gli override nel tag GTM. Dopo pubblicazione autorizzata rilevare `_ga` e nome completo `_ga_*`, dominio/path, expiry/Secure/SameSite. Non usare il default Google come prova. [Guida cookie](https://support.google.com/analytics/answer/11397207?hl=it).
5. Amministrazione → Collegamenti dei prodotti: Ads verificato0; controllare BigQuery, AdSense, AdMob, Ad Manager, DV360, Floodlight, Search Ads360, Search Console, Merchant Center, Google Play e gli altri link elencati. Amministrazione → Account → Dettagli account: verificare condivisione dati/termini applicabili. Non dichiarati tutti assenti in questo audit.
6. Tag Assistant dopo configurazione definitiva: prima scelta/rifiuto nessun tag Analytics; sole Statistiche update nativo prima di ready, una sola pageview; Marketing solo non autorizza Analytics; revoca blocca subito e ricarica, reload non riattiva. Non modificare il trigger del tag verso cookie_consent_update, che rimane solo sincronizzazione. Procedura bridge in COOKIE-CONSENT.md.

**Vercel, progetto esistente loruni-website**

1. Prima del deploy verificare compatibilità Hobby/commerciale, contratto e ruoli, paesi/subresponsabili e garanzie. Chiedere chiarimento su retention complessiva hosting, protezioni, copie e dati statistici; 1ora Runtime Logs e reporting window non bastano.
2. Per la nuova integrazione, progetto → Analytics → Enable Web Analytics nel piano consentito; Speed Insights → seguire Get Started (SDK già integrato). Nessun Plus necessario. Non creare integrazioni duplicate o collegare database. Queste impostazioni **non sono state cambiate** per rispettare il perimetro read-only; la raccolta necessita comunque del nuovo deploy.
3. Build `pnpm build`, output `dist`, install `pnpm install --frozen-lockfile`; mantenere rewrite esatti esistenti. Dopo approvazione, deploy manuale del progetto esistente; non eseguito dall’agente.
4. Nuovo deploy, Network: senza scelta/rifiuto/Marketing solo nessuna richiesta `/_vercel/insights/*` o `/_vercel/speed-insights/*`; con sole Statistiche ciascuno script una volta, intake riuscito, URL puliti, nessun cookie nuovo; revoca e reload nessun invio residuo. Verificare referrer, attribution e metadati reali senza esportare dati personali. Aprire dashboard e attendere ingestione; il test locale non prova l’ingestione Vercel.
5. Valutare Data Preferences sul codice/chat; non è stato modificato e non va automaticamente attribuito ai visitatori.

**Posta / telefono**

1. Account del dominio: verificare servizio Aruba effettivamente acquistato, gestore/contratto, accessi, inoltri verso Gmail o altre caselle, filtri, archivi e copie.
2. Verificare localizzazione, ruoli, trasferimenti e garanzie applicabili per posta dominio/Gmail; il DNS non dimostra questi fatti.
3. Definire periodi o criteri per corrispondenza ordinaria, richieste commerciali e richieste privacy, eventuali registri chiamate/rubriche e copie. Nessuna politica di cancellazione inventata.
4. DKIM pubblicato non prova firma dei messaggi: verifica tecnica degli header da parte del titolare, senza consultare il contenuto della casella. DMARC p=none non impone blocco.

## Fonti normative e procedura di manutenzione

[GDPR ufficiale](https://eur-lex.europa.eu/eli/reg/2016/679/oj/ita), artt5,6,13,15–22,28,44–49; [Codice Privacy](https://www.garanteprivacy.it/codice); [linee guida cookie Garante](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876); [FAQ cookie](https://www.garanteprivacy.it/faq/Cookie). Fonti di prodotto: link nelle sezioni sopra e in legalSources. I fatti tecnici sono separati dalle basi candidate; nessuna dichiarazione automatica GDPR.

Per ogni aggiornamento: verificare servizio e account → aggiornare legalAudit con fonte/stato/data e confirmations solo quando completo → testi/privacy/inventario → aggiornare data/versione → valutare revisione CMP se cambiano servizi/finalità → verifiche codice/browser → approvazione esplicita titolare. Aggiunte Ads/Meta richiedono nuovi dati, basi/ruoli/durate/trasferimenti, gate Basic e teardown prima dell’attivazione. Non mettere approvedForPublication true soltanto perché un deploy è online.

## Verifiche del codice

`pnpm check` eseguito con successo dopo l’integrazione iniziale: typecheck, lint, brand69/10, skill14, sei test Consent Mode/bridge, build e due HTML legali. Ulteriori prove finali e limiti sono registrati in LEGAL-PAGES.md. Il bridge non è stato modificato e non è stata eseguita una nuova sessione Tag Assistant remota. Le prove locali con endpoint simulati verificano il gate e il filtro, non le API interne del collector Vercel o l’ingestione reale.
