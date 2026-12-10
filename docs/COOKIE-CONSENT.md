# CookieConsent e Consent Mode — 2026-11-07

> **Aggiornamento 10 dicembre 2026 — migrazione hosting.** Il titolare ha scelto Cloudflare Pages statico (piano gratuito) e la rimozione dei servizi Vercel. Il progetto Git è stato creato; build, pubblicazione, DNS, contratti del fornitore e comportamento live sono ancora da verificare. Il candidato rimuove i due SDK Vercel, aggiorna informative e CMP alla revisione 3; Google/GTM e i relativi gate restano invariati. Le evidenze e le impostazioni Vercel riportate di seguito descrivono il precedente hosting, non la nuova produzione. Nessuna approvazione privacy è implicita.

## Stato corrente — audit 8 novembre 2026

Aggiornamento privacy successivo: **GTM Live3** pubblicatoalle18:40:24CET, cookieGA4Secure/Lax/180giorni, cookie_updatefalse; gate/bridge invariati e10scenari Preview/Live PASS. GA4 pubblicità0/307, granulariOFF, retention2/2mesi/resetOFF. CMP resta2 perché non sono aggiunti servizi/finalità. Decisioni e prove in [PRIVACY-OPERATIONS.md](PRIVACY-OPERATIONS.md); righe Live2/400giorni sono storiche. Durata cookieCMP e percorsi telemetria ora leggono la fonte unica privacy-policy.ts.

Aggiornamento dopo il push del titolare: produzione Vercel **a2aedca Ready**, SDK e CMP revisione2 online. Agente ha completato l’abilitazione Web Analytics incluso in Hobby e verificato collector Web Analytics/Speed Insights HTTP200, gate e revoca, dati presenti in dashboard. Nessun deploy/commit/push del sito da parte dell’agente. [Prove correnti](GTM-PRODUCTION-VERIFICATION.md); le righe che indicano SDK ancora locali descrivono la fase precedente.

Successiva autorizzazione eseguita: GTM **Live versione2**, pubblicata8novembre2026alle13:56:04CET, collaudo Preview e rete Live PASS. Stato, correzioni booleani/raccolte automatiche, inventario GA4 e checklist in [GTM-PRODUCTION-VERIFICATION.md](GTM-PRODUCTION-VERIFICATION.md). Pubblico ancora CMP revisione1; revisione2 e SDK Vercel restano modifiche locali non distribuite.

La revisione corrente è **2**: richiesta successiva dell’utente integra Web Analytics e Speed Insights di Vercel nella categoria Statistiche. SDK generici ufficiali, dinamici e una sola volta, solo build produzione e consenso valido; filtro `beforeSend` e blocco immediato prima del reload alla revoca. Nessun GA4 diretto, nessun tag GTM modificato. Il bridge mantiene contratto/ordine originali; Vercel non usa cookie_consent_update come trigger e non aggiunge pageview GA4. Fonti, audit pubblico precedente, nuove prove e attivazione manuale in [PRIVACY-AUDIT.md](PRIVACY-AUDIT.md). Le righe seguenti sono lo snapshot storico revisione1; non sono lo stato dei nuovi servizi.

Aggiornamento 2026-11-08: il sito è online su Vercel; l’utente conferma Consent Bridge configurato e test Preview superati, con pubblicazione GTM separata. Le pagine Privacy/Cookie sono ora implementate localmente e collegate alla CMP/footer, ma restano informazioni di trattamento da confermare. Revisione 1 e bridge invariati; sulle informative niente apertura automatica del banner, nessun consenso implicito. Stato e procedura corrente in [LEGAL-PAGES.md](LEGAL-PAGES.md). Le prove del 7 novembre sotto restano riferite al loro snapshot.

Implementazione locale per `https://loruni.it`, CookieConsent **3.2.1** già installato, GTM **GTM-TDJ3BSZL**, GA4 **G-M783ZW5QCD**. Nessun Cookiebot, GA4 diretto, Meta Pixel, dipendenza aggiuntiva, deploy, commit/push o modifica remota del contenitore. Il checkout iniziale era pulito.

## Comportamento del sito

- Entry `src/main.tsx`: CSS ufficiale, override dedicato, inizializzazione unica fuori dagli effetti React. Promise condivisa anche con il comando footer; StrictMode resta attivo.
- Necessari sempre attivi; Preferenze, Statistiche e Marketing inizialmente disattivati e selezionabili separatamente. Rifiuta tutti, Personalizza e Accetta tutti hanno la stessa evidenza; ordine DOM e visivo identico. Nessun cookie wall: il primo banner lascia navigare il sito, mentre il pannello preferenze ha overlay, focus contenuto e chiusura senza salvare.
- `loruni_consent`: cookie tecnico ufficiale della libreria, host-only, path `/`, SameSite=Lax, Secure in HTTPS, durata 182 giorni. Contiene categorie, revisione e metadati generati dalla libreria. Non inviamo UUID, timestamp di consenso o altri identificatori al dataLayer o a un server di logging. Cancellazione/scadenza/cookie non valido fanno riapparire il banner.
- `CONSENT_REVISION = 1`: incrementare in `src/lib/cookie-consent.ts` quando cambiano finalità/servizi, aggiornando contestualmente descrizioni, informative e inventario. Un consenso di revisione precedente non autorizza il caricamento dei tag; viene richiesta una nuova scelta. Le categorie future non sono un'autorizzazione preventiva ad aggiungere fornitori senza questa revisione.
- Preferenze è attualmente una categoria riservata senza servizio. Marketing è predisposto per Google Ads/Meta futuri; questa modifica non li installa. Nessun cookie o storage funzionale facoltativo è introdotto.
- GTM viene richiesto una sola volta per documento, **solo dopo un consenso valido a Statistiche o Marketing**. Rifiuto, sola Preferenze o consenso scaduto non caricano nemmeno il contenitore. Nessun iframe GTM noscript. Script bloccato/offline: scelta e pannello continuano a funzionare, coda inerte, nessun retry automatico. Il consenso non dipende dalla rete.
- Pulizia mirata tramite le API ufficiali `autoClear`/`eraseCookies`: `_ga`, `_ga_*`, `_gid`, `_gat`, `_gat_*` per Statistiche; `_gcl_au`, `_gcl_aw`, `_gcl_dc`, `_gcl_gs`, `_gcl_gb` per Marketing. Solo path `/`, host corrente e `.loruni.it` sui suoi host. Anche cookie conosciuti residui con consenso invalido o categoria già rifiutata vengono rimossi. Nessuna cancellazione generale di cookie/localStorage, nessun cookie Meta ipotizzato. HttpOnly, altri domini/path, storage e cookie non inventariati non sono eliminabili da questa lista: controllarli quando si aggiunge un servizio.
- Se si revoca una categoria precedentemente accettata dopo la richiesta di GTM, viene impostato subito `ga-disable-G-M783ZW5QCD = true`, salvata la scelta e rimossi i cookie gestiti; segue un reload a timeout 0, senza attendere GTM. Questo interrompe gli script già caricati. Al nuovo caricamento solo le categorie mantenute possono ripartire. Preferenze revocate prima di qualsiasi richiesta GTM non richiedono reload. Una richiesta già in volo non è annullabile retroattivamente; cookie di terze parti e dati già ricevuti dai fornitori non vengono cancellati dalla CMP.
- Le schede della stessa origine ricevono un avviso senza dati personali tramite BroadcastChannel e ricaricano lo stato ufficiale del cookie se è cambiato, disabilitando prima GA4. Un controllo su focus/ritorno in visibilità gestisce anche cookie cancellati/scaduti e browser senza BroadcastChannel. Nessun consenso viene trasmesso tra domini o dispositivi. I listener sono installati una sola volta, dopo `run`; il ripristino non viene ritrasmesso, evitando loop. Nei browser senza canale la revoca in una scheda inattiva si applica quando questa viene riattivata.

## Stati ed eventi

In `index.html`, prima di qualsiasi caricamento Google, unico `dataLayer`, unica funzione `gtag`, default di tutti i consensi facoltativi `denied`, `security_storage: granted`. Questo ultimo valore riguarda esclusivamente sicurezza necessaria: non aggiunge servizi né autorizza finalità facoltative. Il flag di disabilitazione GA4 parte da `true`.

| Categoria | Tipi Google |
| --- | --- |
| Statistiche | `analytics_storage` |
| Marketing | `ad_storage`, `ad_user_data`, `ad_personalization` |
| Preferenze | `functionality_storage`, `personalization_storage` |

Accettata → `granted`; rifiutata → `denied`. La lettura avviene dal `cookie` delle callback, dopo che CookieConsent ha caricato lo stato. Nessuna chiamata anticipata ad `acceptedCategory()`.

Sequenza lato sito, a ciascuno stato distinto:

1. Pulizia dei cookie conosciuti rifiutati; aggiornamento immediato del flag GA4.
2. `gtag('consent', 'update', tuttiISetteStati)`.
3. `dataLayer.push({event: 'cookie_consent_update', ...})`.
4. Solo se necessario e non in revoca: accodamento di `gtm.js` con `gtm.start`, inserimento di un solo script contenitore. Oppure reload immediato in caso di revoca con contenitore già richiesto.

`onFirstConsent` marca la provenienza; il successivo `onConsent` pubblica una sola volta. `onConsent` ripristina anche il consenso salvato; `onChange` gestisce le modifiche. Stati identici non generano eventi ulteriori.

| Campo di `cookie_consent_update` | Valori |
| --- | --- |
| `consent_source` | `first`, `restored`, `changed`, `revoked` (almeno una categoria tolta, anche con altre aggiunte) |
| `consent_revision` | `1` |
| `consent_sequence` | Contatore da 1, locale al documento |
| `consent_preferences`, `consent_analytics`, `consent_marketing` | Booleani reali |
| `consent_reload_required` | Booleano; se true nessun tag di misurazione deve avviarsi |

Nessun evento di consenso viene pubblicato prima di una scelta valida. Nessun evento `page_view`/GA4 viene generato dal codice del sito. Il reload con consenso salvato pubblica una volta `restored`; il reload reale è un nuovo caricamento, con contatore ripartito.

**La posizione consecutiva nel dataLayer non garantisce che il comando `gtag consent update` sia applicato prima dell'evento successivo.** In GTM il trigger richiesto `cookie_consent_update` deve avviare esclusivamente il bridge sandbox con `updateConsentState`. Il bridge accoda `cookie_consent_ready`; l'API nativa ha precedenza sugli elementi in coda dopo la conclusione dell'evento corrente. Solo `ready`, con filtri di categoria e consenso aggiuntivo, può attivare i tag. Nessun timeout empirico, `eventCallback` o priorità di firing viene usato come prova dell'ordine. Il sito da solo non può garantire le regole dei tag contenuti nel GTM remoto.

## Configurazione manuale esatta in GTM (da eseguire insieme, prima del deploy)

Non è stata eseguita da questa task. Operare in un workspace del contenitore `GTM-TDJ3BSZL`, controllando i tag ripristinati prima di cambiarli. Non pubblicare ancora.

1. **Audit dei tag esistenti.** Identificare tutti i Google tag, GA4 Event, Ads, Conversion Linker, Custom HTML, template, pixel e tag in sequenza. Cercare trigger All Pages, Initialization, Consent Initialization, History Change, timer e DOM Ready che possano avviare misurazioni. Rimuovere i trigger di misurazione indipendenti dal consenso. Un semplice `denied` nei controlli incorporati abilita comunque comportamenti di Consent Mode avanzato: serve bloccare il firing. Verificare anche ID e destinazioni collegate, non solo i nomi dei tag. Il solo consenso Marketing carica GTM: perciò eventuali tag GA4 All Pages restano un errore critico anche se nel codice i default sono denied.
2. **Abilitare panoramica consenso.** Admin → Impostazioni contenitore → Abilita panoramica del consenso (Consent Overview). Non aggiungere un'altra CMP, snippet GTM o default da Custom HTML. Il default è già nella pagina prima del contenitore.
3. **Variabili Data Layer, versione 2**, senza valori di default. Creare queste variabili con nomi e chiavi esatti:

   | Nome GTM | Nome variabile livello dati |
   | --- | --- |
   | `DLV - consent_preferences` | `consent_preferences` |
   | `DLV - consent_analytics` | `consent_analytics` |
   | `DLV - consent_marketing` | `consent_marketing` |
   | `DLV - consent_reload_required` | `consent_reload_required` |
   | `DLV - consent_source` | `consent_source` |
   | `DLV - consent_revision` | `consent_revision` |
   | `DLV - consent_sequence` | `consent_sequence` |

4. **Template personalizzato sandbox**, nome `LORUNI - Consent bridge`. Modelli → Modelli di tag → Nuovo. Nella scheda Campi creare sette campi di tipo Input testo, con riferimento alle variabili consentito: `preferences`, `analytics`, `marketing`, `reloadRequired`, `source`, `revision`, `sequence`. Nella scheda Codice incollare integralmente [gtm/consent-bridge.js](gtm/consent-bridge.js). Non usare Custom HTML e non aggiungere questo file all'app.
   Permessi: `access_consent` in **scrittura** per i sette tipi Google della tabella/stati (analytics_storage, ad_storage, ad_user_data, ad_personalization, functionality_storage, personalization_storage, security_storage); `access_globals` **lettura/scrittura** sul solo `dataLayer` per `createQueue`. Nessuna rete, cookie o script injection. Controllare i permessi suggeriti dall'editor e limitarli a questi. Il codice usa confronto stretto `=== true`: dati assenti/stringhe non autorizzano alcuna categoria.
5. **Trigger `CE - cookie_consent_update`**: tipo Evento personalizzato, nome evento esatto `cookie_consent_update`, Tutti gli eventi personalizzati (nessun filtro). Creare tag dal template `LORUNI - Consent bridge`, nome `LORUNI - Sincronizza consenso`. Assegnare ogni campo alla corrispondente DLV con l'intero valore `{{DLV - ...}}`, senza testo o virgolette aggiunti; `reloadRequired` usa `{{DLV - consent_reload_required}}`. Trigger solo `CE - cookie_consent_update`; opzione firing Una volta per evento; consenso aggiuntivo **nessun consenso aggiuntivo richiesto** (deve poter negare il consenso). Nessun tag di Analytics/Ads deve usare questo trigger o essere sequenziato al bridge sul medesimo evento.
6. **Trigger `CE - analytics consent ready`**: Evento personalizzato, nome esatto `cookie_consent_ready`, Alcuni eventi personalizzati: `{{DLV - consent_analytics}}` uguale a `true` **E** `{{DLV - consent_reload_required}}` uguale a `false`. In Anteprima verificare che le DLV restino booleani, non stringhe; il bridge non emette `ready` durante il reload.
7. **Google tag GA4 unico**: ID `G-M783ZW5QCD`; trigger esclusivo `CE - analytics consent ready`. Impostazioni consenso → **Richiedi consenso aggiuntivo per l'attivazione del tag → `analytics_storage`**. I controlli incorporati da soli non bastano. Opzioni avanzate → Opzioni di attivazione tag → **Una volta per pagina**. Parametri di configurazione: `send_page_view` = booleano `true`, `allow_google_signals` = booleano `false`, `allow_ad_personalization_signals` = booleano `false`. Nessun secondo tag GA4 config o evento `page_view`: il Google tag invia l'unico page_view iniziale dopo il consenso. Un successivo aggiornamento Preferenze/Marketing senza reload non lo deve ripetere. Non aggiungere `ad_storage` come requisito GA4: bloccherebbe la scelta delle sole Statistiche.
8. **Altri eventi GA4**, se già esistono: richiedere `analytics_storage` anche sui singoli tag; aggiungere `DLV - consent_analytics == true` ai loro trigger effettivi e verificare che il Google tag sia già inizializzato. Non collegare eventi di engagement al trigger di sincronizzazione. Non creare altri page_view. In GA4 → Amministrazione → Stream di dati → stream web: lasciare la misurazione avanzata disattivata per questo primo collaudo; disabilitare Google Signals/collegamenti pubblicitari non approvati e verificare le destinazioni connesse. Riattivare singoli automatismi solo dopo inventario e verifica della revoca.
9. **Ads/Conversion Linker/Meta**: nessuna nuova installazione adesso. Eventuali tag pubblicitari esistenti devono essere sospesi finché finalità/informative non sono confermate. In futuro creare trigger `cookie_consent_ready` con `consent_marketing == true` E `consent_reload_required == false`; richiedere `ad_storage`, `ad_user_data`, `ad_personalization` come consensi aggiuntivi sui tag pertinenti, compresi Custom HTML e conversion linker. Per conversioni usare anche l'evento commerciale reale e un controllo di categoria; non trasformare ogni update del consenso in una conversione. Prevedere teardown ufficiale se disponibile, mantenendo reload alla revoca. Aggiornare revisione, cookie, testi e policy prima di attivarli.

## Tag Assistant: criteri di accettazione remoti

Avviare `pnpm dev --host 127.0.0.1` e collegare Anteprima GTM all'URL locale mostrato. Non serve deploy per questo primo test. Per controllare eventuali cookie `.loruni.it` e impostazioni HTTPS servirà poi una verifica autorizzata sul dominio. Usare profili puliti o cancellare esclusivamente i dati dell'origine di test tra scenari; non misurare visite di prova in produzione se non previsto.

1. Prima visita: nessuna richiesta `gtm.js`, `gtag/js`, Analytics `collect` o pixel; nessun cookie statistico. Tag Assistant può non collegarsi finché il contenitore è bloccato: è atteso. Non forzare un loader anticipato per aggirarlo. Il comando `default` in dataLayer ha sei denied e security granted.
2. Rifiuta tutti e sola Preferenze: persistenza corretta, nessun GTM/Analytics/Ads anche dopo reload.
3. Sole Statistiche: dopo la scelta compare un solo GTM, poi `cookie_consent_update → bridge → cookie_consent_ready`. Nel tab Consenso, su **ready** analytics granted, tutti i tipi Ads denied; il Google tag è attivato una volta e c'è un solo page_view per questo documento. Controllare payload/rete, non solo stato “Tag attivato”.
4. Solo Marketing: Analytics denied; Google tag e tutti i GA4 Event devono risultare **non attivati**. Nessun `collect` Analytics e nessun cookie `_ga`. Nessun pixel pubblicitario, dato che non è ancora previsto un servizio attivo.
5. Tutto: mapping completo; un solo page_view, niente tag pubblicitari non approvati. Modifica delle sole Preferenze con analytics invariato: nessun page_view aggiuntivo.
6. Reload con consenso salvato: un solo update `restored`, una sola inizializzazione GTM e un page_view solo se Statistiche resta attiva. Il banner non riappare.
7. Revoca Statistiche/Marketing: usare Preserve log in Network e Tag Assistant. `revoked` con reload_required true, nessun ready sul documento uscente, reload; sul nuovo documento i tag revocati non si avviano e i cookie conosciuti sono assenti. Se resta soltanto Marketing, GA4 resta bloccato; se restano Statistiche, la nuova pagina può produrre un nuovo page_view. Controllare anche timer/scroll/link click dopo la revoca e dopo attesa. Il reload non annulla richieste già partite.
8. GTM bloccato, cookie scaduto, revisione cambiata, mobile, tastiera e reduced motion: ripetere i controlli pertinenti. Nel Preview confermare che `cookie_consent_update` non attivi alcun tag di misurazione e che su `ready` l'aggiornamento nativo sia già applicato.

La modalità Basic completa è **da confermare con questo audit e collaudo del contenitore**. Il flag GA4 e il gate locale non correggono una configurazione remota che invii eventi/pubblicità di altre destinazioni. Non è stata ispezionata o modificata da questa task.

## Informative e attività prima della pubblicazione

Nel repository iniziale del 7 novembre mancavano Privacy/Cookie Policy e dati del titolare. L’8 novembre sono stati aggiunti `/privacy-policy` e `/cookie-policy`, dati del titolare confermati, routing e link nel footer, banner e pannello. Le pagine sono leggibili senza consenso e senza JavaScript nella build. La sezione “Informative in preparazione” è sostituita dai collegamenti reali; nessuna revisione del consenso è stata incrementata per questi link.

Prima della pubblicazione definitiva restano da confermare basi giuridiche tecniche/contatti, conservazione, ruoli e contratti dei fornitori, trasferimenti, eventuale DPO e cookie GA4 dopo pubblicazione GTM. L’elenco campo per campo, le fonti e le prove sono in [LEGAL-PAGES.md](LEGAL-PAGES.md). Le pagine restano in stato di verifica e noindex. La sola memoria nel browser non è un registro server dei consensi; nessuna dichiarazione automatica di conformità legale.

## Fonti ufficiali consultate

- [CookieConsent: configurazione, callback, cookie e revisioni](https://cookieconsent.orestbida.com/reference/configuration-reference.html)
- [Google: integrazione CMP e limite della coda gtag](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis)
- [Google: API updateConsentState e precedenza sulla coda](https://developers.google.com/tag-platform/tag-manager/templates/api#updateconsentstate)
- [Google: Basic e Advanced Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Google: controlli incorporati e consenso aggiuntivo](https://support.google.com/tagmanager/answer/10718549)

Risultati locali e limiti del collaudo in [COOKIE-CONSENT-VERIFICATION.md](COOKIE-CONSENT-VERIFICATION.md).
