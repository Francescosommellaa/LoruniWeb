# Privacy della landing LORUNI — decisioni operative, 8 novembre 2026

> **Aggiornamento 10 dicembre 2026 — migrazione hosting.** Il titolare ha scelto Cloudflare Pages statico (piano gratuito) e la rimozione dei servizi Vercel. Il progetto Git è stato creato; build, pubblicazione, DNS, contratti del fornitore e comportamento live sono ancora da verificare. Il candidato rimuove i due SDK Vercel, aggiorna informative e CMP alla revisione 3; Google/GTM e i relativi gate restano invariati. Le evidenze e le impostazioni Vercel riportate di seguito descrivono il precedente hosting, non la nuova produzione. Nessuna approvazione privacy è implicita.

Questa procedura riguarda il sito informativo di un cocktail bar, senza pagamenti, account, form o prenotazioni online. Non è una certificazione dell’intera attività fisica. Il titolare ha chiesto di adottare criteri proporzionati, confermato MFA su tutti gli account e confermato DPO/DPIA non necessari per questo perimetro. Sono quindi decisioni chiuse per il sito attuale, da riesaminare soltanto al cambiare di trattamenti e rischio; nessun campo DPO mancante nelle informative.

Fonte unica delle durate e delle basi adottate: `src/lib/privacy-policy.ts`. Le informative usano la configurazione centralizzata. Nessun nuovo database, server CMP, archivio di visitatori o servizio commerciale introdotto.

## Finalità e basi adottate

| Attività | Base adottata | Necessità e bilanciamento |
| --- | --- | --- |
| Consegnare le pagine e proteggere il servizio | Art6(1)f GDPR | Interesse concreto a rispondere alla richiesta del browser e prevenire abusi. Solo dati necessari alla connessione, nessun archivio proprio di navigazione, copie diagnostiche brevi; statistiche separate e facoltative. Impatto limitato rispetto all’aspettativa di visitare un sito sicuro. Opposizione valutabile nei presupposti dell’art21. Limiti delle elaborazioni del fornitore esplicitati, non coperti automaticamente da questo bilanciamento. |
| Ricordare/ripristinare/rifiutare il consenso | Art6(1)f per la gestione tecnica, esenzione art122 Codice Privacy per cookie necessario | Una scelta persistente evita nuove richieste e impedisce attivazioni non autorizzate. Cookie sul dispositivo, nessun invio del suo identificativo al dataLayer o registro server aggiunto. |
| Email e telefono spontanei | Art6(1)f per informazioni generali; art6(1)b soltanto per misure precontrattuali richieste | Rispondere al contatto usando dati pertinenti, nessun riuso per marketing o pubblicazione, durata limitata. Non chiedere un consenso generico per poter rispondere. |
| Richieste sui diritti privacy | Art6(1)c, adempimenti GDPR | Riscontro, identificazione proporzionata quando necessaria e prova minima dell’esito. |
| GA4, Web Analytics, Speed Insights | Art6(1)a, Statistiche facoltative | Nessuna raccolta prima della scelta/rifiuto, revoca e pulizia; nessun Ads/Meta, profilazione pubblicitaria o User-ID introdotto. |

L’adozione di queste basi è richiesta dal titolare nella task e documentata come decisione sul sito attuale, non parere professionale su trattamenti futuri. Fonte normativa: [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/ita), articoli5/6/7/13/21/25/28/30/32–35/37/44–49; [Garante, cookie](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876).

## Conservazione e chi la applica

| Dati | Regola | Applicazione effettiva / limite |
| --- | --- | --- |
| Scelta CMP |182giorni dalla scelta/modifica | CookieConsent applica la scadenza; codice legge il valore condiviso. Non è archivio server. |
| Cookie GA4 |180giorni; cookie_update=false; Secure; SameSite=Lax | GTM Live **versione3**, pubblicata8novembre2026alle18:40:24CET. _ga scade180giorni dalla creazione senza rinnovo al reload. Il cookie di sessione _ga_M783ZW5QCD rinnova invece a180giorni dall’ultimo aggiornamento: nel test la scadenza avanza di5secondi al reload. Parametro cookie_updatefalse e rinnovo di questo cookie non sono trattati come equivalenti. Entrambi eliminati alla revoca; limiti browser possibili. |
| Dati evento e utente GA4 |2mesi entrambi, reset nuova attività OFF | Salvato e riletto nell’account. Google indica applicazione dopo24ore. Non è durata di tutti i report aggregati; nessun export sistematico previsto dal sito. |
| Contatti generali/email/appunti telefonici |180giorni dalla chiusura | Il titolare elimina dati e copie gestibili durante revisione almeno ogni30giorni. La durata è la scadenza di cancellazione: non attendere la revisione successiva se la supera. Può eliminare prima quando non servono. Nessuna lettura/cancellazione di messaggi eseguita dall’agente, nessuna regola casella automatica attestata. |
| Richieste privacy |365giorni dalla chiusura, solo prova minima | Titolare, stessa revisione; cancellare prima allegati/identità superflui appena non servono. Non conservare intere caselle per questo motivo. |
| Copie diagnostiche proprie |7giorni dalla chiusura del problema | Non creare log identificanti per default. Se necessari, riduzione, accesso limitato e cancellazione entro scadenza. |
| Eventuali incidenti |730giorni dalla chiusura, prova minima | Solo se accade un incidente, file privato cifrato o altro documento protetto del titolare, non Git/Brain. Nessun server dedicato o raccolta preventiva di dati dei visitatori. Rivalutare prima se cessano le esigenze. |
| Eccezioni per controversia/obbligo specifico |Solo dati necessari e durata motivata | Indicare motivo, base, responsabile della revisione e nuova scadenza; niente blocchi indefiniti o “conservare tutto per10anni”. |
| Vercel sessione visitatore Web Analytics |24ore secondo documentazione del fornitore | Non equivale a retention di tutti i dati tecnici/aggregati. Fonte [Web Analytics privacy](https://vercel.com/docs/analytics/privacy-policy). |
| Hosting e altri dati Vercel |Criteri pubblici del fornitore: servizio, sicurezza, obblighi applicabili | Nessuna durata complessiva verificata. Runtime Logs1ora e finestra report Hobby non sono retention totale. Il sito non può forzare cancellazioni dei registri interni Vercel. Link diretti nelle informative, limite riportato senza numeri inventati. |

Il titolare prende in carico la revisione operativa; il software non può garantire autonomamente operazioni nella casella o nei sistemi dei fornitori. Per il sito statico non c’è un backend su cui installare un job di cancellazione. Non aggiungerlo soltanto per simulare un adempimento.

Nella revisione mensile eliminare anche i record che raggiungerebbero la scadenza entro la revisione successiva, così il controllo a lotti non prolunga il massimo di180giorni. `retentionDueForReview` implementa questa selezione per i futuri archivi gestiti; `retentionExpired` resta il limite esatto per job frequenti. Le sole eccezioni sono quelle motivate e riesaminate separatamente.

## Procedura leggera per diritti e incidenti

Il titolare controlla il recapito privacy pubblicato. Registra in un documento privato la data della richiesta, categoria, termine e risultato, limitando i dati. Risponde ordinariamente entro un mese; eventuali proroghe motivate secondo art12. Chiede prova d’identità soltanto se necessaria e proporzionata. Per cancellazioni/statistiche identifica la richiesta e usa i controlli disponibili dei fornitori, senza promettere identificazione tramite email se GA4 non raccoglie email.

In caso di incidente: contenere, conservare le sole evidenze necessarie, valutare dati/rischi/persone coinvolte e documentare decisioni e rimedi. Se ricorrono i presupposti, notifica al Garante senza ingiustificato ritardo e ove possibile entro72ore dalla conoscenza; comunicazione agli interessati nei casi dell’art34. Anche una violazione non notificata richiede motivazione/documentazione ai sensi art33(5). Un documento protetto è sufficiente come mezzo: il GDPR non impone un “server delle violazioni”. Fonte [Garante, data breach](https://www.garanteprivacy.it/data-breach).

Questa tabella delle attività è una base documentale interna per il perimetro corrente; l’eventuale obbligo di registro art30 non si esclude per la sola piccola dimensione o mancanza di pagamenti. Non pubblicare dati di richieste/incidenti nel repository. Nessuna certificazione, DPO o DPIA acquistati/creati automaticamente.

## Regole obbligatorie per gli sviluppi futuri

1. Prima di raccogliere nuovi dati: classificare dati/finalità/base, destinatari, durata, decorrenza e accessi. La soglia DPO/DPIA si rivaluta solo con un cambio di rischio/perimetro.
2. Per record propri usare `retentionDeadline` e `retentionExpired` nel backend effettivo; scadenza ancorata a chiusura, non a lettura o generico aggiornamento. Implementare cancellazione automatica e test anche delle copie prima di abilitare raccolta. Eccezioni motivate separate.
3. Nuovi SDK/tag/embed: gate del consenso, revoca, minimizzazione e inventario. Nessuna PII in URL/eventi. Informative aggiornate e revisione CMP se cambiano scopi/servizi, non per i soli recapiti.
4. `pnpm privacy:check` fa parte di `pnpm check` e CI. Segnala nuove primitive dirette di persistenza/rete nel sorgente; va esteso con prove comportamentali quando una nuova funzionalità le richiede. Non prova ogni possibile comportamento di librerie di terzi.
5. Per futuri provider recuperare condizioni/ruoli/trasferimenti; non sostituirli con la sola dimensione dell’attività o con un link generico.

## Stato fornitori e dati commerciali

Piano Vercel **Hobby**, effettivamente usato, dichiarato nelle informative. [Hobby](https://vercel.com/docs/plans/hobby) è destinato a uso personale non commerciale; il [DPA pubblico](https://vercel.com/legal/dpa) ha ambitoPro/Enterprise. Nessun accordo individuale o garanzia del singolo account attestati. Link [privacy Vercel](https://vercel.com/legal/privacy-notice), [Web Analytics](https://vercel.com/docs/analytics/privacy-policy), [Speed Insights](https://vercel.com/docs/speed-insights/privacy-policy); sono trasparenza, non esenzione o soluzione contrattuale automatica. Nessun acquisto o accettazione di termini eseguiti.

Google e Aruba: riferimenti ufficiali inseriti, routing DNS distinto da conservazione/inoltri effettivi. Il titolare dichiara assenza di accordi individuali: non equivale ad assenza delle condizioni standard dei servizi. Non si inventano DPA sottoscritti o trasferimenti garantiti.

I soli campi anagrafici/commerciali futuri vuoti sono partitaIVA, indirizzo del locale e telefono pubblico LORUNI (`legalConfig.business`). Identità, indirizzo e recapiti attuali del titolare restano disponibili e non vengono sostituiti con quelli non ancora noti del negozio. Questi tre campi non sono presentati come unica condizione sufficiente a certificare il GDPR. `approvedForPublication:false` e noindex restano finché la revisione sostanziale dei fornitori non è conclusa.

## Prove tecniche della correzione

Preview e Live Chromium:10scenari, collector Google reali204; nessun hit prima/rifiuto/soloMarketing/revoca, una page_view per documento autorizzato, nessuna duplicazione alla modifica Preferenze; cookieSecure/Lax/180giorni e _ga non rinnovato al reload. Dati sanitizzati in `docs/privacy-audit/2026-11-08-privacy-fix-preview.json` e `2026-11-08-privacy-fix-live.json`. GA4 UI: personalizzazione0/307regioni, granulariOFF, SignalsOFF, datiutenteOFF; conservazione2/2mesi e resetOFF salvati. Il cambio riguarda il futuro, non garantisce la cancellazione retroattiva di dati già raccolti.
