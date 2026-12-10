# LORUNI — attività successive al collaudo tecnico

> **Aggiornamento 10 dicembre 2026 — migrazione hosting.** Il titolare ha scelto Cloudflare Pages statico (piano gratuito) e la rimozione dei servizi Vercel. Il progetto Git è stato creato; build, pubblicazione, DNS, contratti del fornitore e comportamento live sono ancora da verificare. Il candidato rimuove i due SDK Vercel, aggiorna informative e CMP alla revisione 3; Google/GTM e i relativi gate restano invariati. Le evidenze e le impostazioni Vercel riportate di seguito descrivono il precedente hosting, non la nuova produzione. Nessuna approvazione privacy è implicita.

## Stato corrente dopo le correzioni privacy

GTM **Live3**, pubblicato8novembre2026alle18:40:24CET: cookieGA4Secure/Lax/180giorni, cookie_updatefalse; Preview e Live10scenari PASS. GA4 proprietà: personalizzazione0/307, granulariOFF, retention eventi/utenti2mesi e resetOFF. Informative locali2026-11-08.4, criteri/basi centralizzati, procedura proporzionata e controllo privacy in CI. [Decisioni e prove](PRIVACY-OPERATIONS.md).

**Chiusi per il perimetro attuale:** basi tecnici/contatti, criteri di conservazione propri, DPO/DPIA non necessari dichiarati dal titolare, MFA confermata, flagcookie e impostazioni pubblicitarie, riferimenti dei fornitori, procedura essenziale richieste/incidenti. Non richiedere nuova conferma DPO/DPIA senza cambiamento del rischio. Non introdurre server per incidenti o consenso come requisito automatico.

| Attività realmente residua | Stato e responsabilità |
| --- | --- |
| Dati commerciali futuri | Solo partitaIVA, indirizzo locale, telefono pubblicoLORUNI rimangono vuoti in legalConfig.business. Recapiti attuali del titolare confermati e disponibili. |
| Condizioni effettive dei fornitori | Aperto: uso commerciale su Hobby e ambitoDPA, ruoli/trasferimenti account, gestione effettiva posta/inoltri. Link e limiti inseriti, nessun accordo inventato. Rinvio a informative terze non equivale a verifica contrattuale. Non risolto senza prova o decisione sul servizio; nessun acquisto/accettazione di termini autorizzati in questa task. |
| Rilascio dei testi e regole locali | Nuovi testi/.4 e controlli non ancora distribuiti. Nessun commit/push/deploy sito eseguito dall’agente; GTM3 e impostazioni GA4 sono già attivi. |
| Gestione ordinaria | Titolare: revisione/cancellazione contatti almeno ogni30giorni rispettando scadenze, gestione richieste/incidenti se presenti. Non è un progetto software da costruire né un’automazione di casella già installata. |

Restano limiti di prova (altri browser, screen reader, touch fisico), non una lista infinita di nuove funzionalità. Non rimuovere avvisi contrattuali o approvare automaticamente le informative per dichiarare che mancano soltanto i dati commerciali.

## Registro precedente al nuovo intervento

Le righe seguenti conservano il contesto dell’audit; i punti chiusi sopra non sono richieste ancora aperte.

Aggiornamento 8 novembre 2026. L’autorizzazione successiva del titolare permette correzioni e pubblicazione GTM se i controlli tecnici passano. Non equivale ad approvazione legale delle informative. Stato della pubblicazione e prove finali nel rapporto di collaudo; audit precedente e fonti in [PRIVACY-AUDIT.md](PRIVACY-AUDIT.md).

**GTM Live versione2 pubblicata8novembre2026,13:56:04CET.** [Collaudo](GTM-PRODUCTION-VERIFICATION.md): Preview e rete reale Live PASS, anche revoca multitab e navigazione pubblica. Cookie GA4 ora osservati e inventario locale completato; la relativa riga sotto è una procedura da ripetere alle modifiche, non un dato ancora ignoto. Contratti/privacy restano aperti. Nessun deploy del codice locale eseguito.

Aggiornamento successivo: il titolare ha distribuito a2aedca su Vercel. SDK/CMP revisione2 online; agente ha abilitato Web Analytics incluso in Hobby, verificato entrambi i collector HTTP200 e la ricezione nelle dashboard. Le righe “attivazione/deploy/ingestione” sotto sono ora **completate tecnicamente**, mentre conservazione, contratto Hobby e metadati non garantiti dall’API restano aperti. Fonte e limiti del test (inclusione webdriver solo nel profilo di test) nel rapporto. Nessun commit/push/deploy del sito eseguito dall’agente.

| Area / dato mancante | Perché serve / come recuperarlo | Rischio / priorità | Blocco delle attività |
| --- | --- | --- | --- |
| Privacy: basi definitive per funzionamento/sicurezza e contatti, interessi legittimi e bilanciamento | Titolare con consulente: valutare proposte nella tabella trattamenti dell’audit, non consenso universale | Giuridico materiale, alta | Non dimostra un guasto CMP; impedisce approvazione definitiva delle informative |
| Vercel: compatibilità Hobby con progetto commerciale | Termini §4 e piano Hobby, chiedere chiarimento o scegliere piano compatibile; nessun acquisto autorizzato | Contrattuale materiale, alta | Non è difetto del gate; non acquistare o cambiare piano automaticamente |
| Hosting: retention complessiva log, copie, sicurezza | Condizioni account e supporto Vercel; 1ora Runtime Logs è solo finestra consultabile | Giuridico/contrattuale, alta | Informativa incompleta; non blocco tecnico automatico GTM |
| Fornitori: entità, ruoli, accordi effettivamente accettati, paesi/subresponsabili/garanzie trasferimenti e copia | Contratti degli account Google/Vercel/posta e documenti aggiornati; DPA Vercel Pro/Enterprise non attribuito automaticamente a Hobby | Giuridico materiale, alta | Nessuna attestazione di conformità; attività tecniche indipendenti proseguono |
| GA4: altri collegamenti e archivi/export | Amministrazione → Collegamenti dei prodotti, in particolare BigQuery; Account → Dettagli account → Condivisione dati/termini | Privacy/configurazione, alta | Ads0 verificato, altri non dichiarati assenti; verificare destinazioni effettive prima di Live |
| GA4: personalizzazione proprietà 307/307 e dati granulari attivi | Raccolta dei dati → impostazioni avanzate; distinguere da parametri tag allow_* false e Consent Mode | Privacy/configurazione, alta | Non automaticamente un invio non autorizzato; rete/tag devono superare il collaudo |
| GA4: avviso più tag/contenitori | Stream → Configura tag: Untitled tag/GTM-M6R8CB83 e loruni.it; sito usa solo GTM-TDJ3BSZL. Verificare destinazioni senza eliminazioni arbitrarie | Tecnico/privacy, alta | Duplicazioni o destinazioni impreviste sarebbero bloccanti; sola esistenza di altro contenitore non lo dimostra |
| GA4: retention export/aggregati | Confermare archivi oltre i controlli letti (eventi2mesi, utenti14mesi/reset attivo) | Privacy, media | Conservazione non generalizzata |
| Cookie GA4: inventario dopo Live | Browser pulito e consenso Statistiche: nome completo, dominio/path, expiry, Secure/SameSite; niente valori nei report | Documentale/tecnico, alta dopo pubblicazione | Nessun valore predefinito attribuito al sito senza misura |
| Cookie GA4: flag Secure | Nella prova Live i due cookie _ga non hanno Secure; valutare cookie_flags=SameSite=Lax;Secure nel tag, con nuovo collaudo e versione. CMP tecnico già Secure | Tecnico/privacy, media | Non ha impedito il gate opt-in o la pubblicazione; attributo riportato fedelmente |
| Vercel Web Analytics e Speed Insights: collaudo a ogni rilascio pertinente | Attivazione inclusa, deployment del titolare a2aedca, collector reali HTTP200 e dashboard già verificati. Ripetere prima scelta/rifiuto/Statistiche/revoca se cambia l’integrazione | Tecnico, media; compatibilità Hobby resta alta | Completato tecnicamente l’8 novembre; non equivale ad approvazione contrattuale o legale |
| Vercel statistiche: conservazione e metadati ulteriori | Confermare documenti applicabili all’account e ciclo di conservazione; URL evento verificati senza query/frammenti. Reporting window non è retention totale; beforeSend non espone ogni metadato, inclusi tutti i dati derivati lato server | Privacy, alta | Ingestione verificata; nessuna dichiarazione di anonimato assoluto o retention complessiva confermata |
| Vercel Data Preferences codice/chat | General → Improve models with this project’s data selezionato nell’audit; decisione del titolare | Contrattuale/riservatezza codice, media | Non modificato; non prova uso AI dei dati visitatori |
| Email dominio/Gmail: provider effettivi, inoltri, accessi, archivi e localizzazione | Account email/contratti: DNS suggeriscono Aruba; non leggere messaggi o segreti per l’audit | Privacy/contrattuale, alta | Informativa incompleta, non difetto GTM |
| Email/telefono: criteri retention, operatore telefonico, copie e richieste privacy | Decisione titolare per tipologia di richiesta; nessuna scadenza inventata | Giuridico/organizzativo, alta | Approvazione legale aperta |
| Email: DKIM/alignment effettivi | Titolare controlla header di messaggio di test; DNS a1 pubblicato e DMARC p=none non dimostrano firma o enforcement | Tecnico email, media | Non blocca consenso o GTM |
| Approvazione finale informative | Completare campi con fonte/prova e revisione del titolare, poi valutare approvedForPublication e indicizzazione | Giuridico materiale, alta | approvedForPublication resta false, noindex conservato |
| Verifiche ulteriori | Screen reader, touch fisico e altri browser quando disponibili; non dedotti da Chromium | Accessibilità/qualità, media | Non dichiarati eseguiti |

Ads, Meta Pixel, ecommerce e prenotazioni restano fuori perimetro. Nuove integrazioni richiedono informative, revisione CMP, gate/teardown e collaudo pertinenti prima dell’attivazione.
