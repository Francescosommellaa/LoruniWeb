# Context-first UX: installazione e valutazione del 3 dicembre 2026

`context-first-ux` è il riferimento metodologico principale per progettazione,
redesign, audit UX/UI e interazioni di LoruniApps e LoruniWeb. È disponibile
anche nel laboratorio LoruniStudio. Impeccable, Taste ed Emil Kowalski sono
complementi selezionati quando servono; le richieste dell'utente, il prodotto,
gli asset e i contratti correnti prevalgono su tutti i loro esempi.

## Installazione e conservazione

Il pacchetto allegato contiene 11 file originali: README, SKILL, sette riferimenti
e due file eval. Sono conservati integralmente, sui byte, senza modifiche alle
istruzioni o ai riferimenti. Lo ZIP originale è in `.agents/skill-references/`;
SHA-256 `8afcd76b4e772417bec7974b5bff323ec6661557017fb36fab23c8228f5670d6`.
Fonte `user-package`, senza inventare commit o licenza assente. I tre complementi
sono installati localmente: Apps usa Impeccable 4.11.1 e Taste 2.5.1; Web conserva
le proprie revisioni già installate. Emil è presente in entrambi. Le nuove copie
da installazioni personali hanno fonte `local-archive`, snapshot ZIP, impronte
e notices originali; nessun presunto aggiornamento upstream.

Le skill sono in `.agents/skills/` in ciascun repository, rilevate con `skills/list`
del backend Codex (`forceReload`, scope repo, enabled). Il controllo verifica
anche errori e duplicati. Una chat già aperta può richiedere un nuovo turno.
La discovery prova la disponibilità, non la selezione implicita su ogni prompt.
Manifest e controlli locali verificano file, riferimenti, archivio e SHA; le
verifiche delle fonti Git/licenze preesistenti restano attive. `.gitattributes`
preserva i byte dei pacchetti originali. I file vendor non sono codice runtime:
il lint dell'app resta applicato ai suoi sorgenti e i pacchetti sono controllati
separatamente. Nessuno starter, dipendenza runtime o interfaccia è stato adottato.

## Scelta della collocazione

È stata provata la lettura da `A:/LoruniSkills`. Codex riconosce le cartelle
collegate, come previsto dalla [documentazione ufficiale](https://learn.chatgpt.com/docs/build-skills).
Il test Git isolato ha però dimostrato che un checkout in una cartella versionata
collegata può riscrivere il file centrale condiviso. `skills.config` abilita o
disabilita skill, non aggiunge una root di discovery. Per questi repository già
versionati è stata quindi applicata l'alternativa chiesta dal titolare: copie
locali verificabili, senza junction o dipendenze assolute dalla macchina.
La libreria centrale sperimentale è stata archiviata e ritirata dal percorso operativo, dopo aver
conservato pacchetti e provenienza. Il suo catalogo resta nelle prove locali;
non è una fonte operativa da mantenere in parallelo.

## Integrazione e compatibilità

| Fonte | Ruolo |
| --- | --- |
| Context-first UX | Contesto reale, problema, alternative, decisione, accettazione |
| Impeccable | Critica, gerarchia, chiarezza e rifinitura |
| Taste | Direzione visiva dopo il brief e nel sistema approvato |
| Emil (`emil-design-eng`) | Feedback e movimento utile, focus e interazioni |
| Skill tecniche/accessibilità | Implementazione e verifiche dello stack effettivo |

Leggere solo le skill necessarie. Una riparazione locale usa la modalità ridotta,
senza riaprire domande già risolte. Per Apps restano obbligatorie le schede UX
integrali, PRODUCT/DESIGN, permessi server, prezzi riservati, replay e SSE.
Per Web restano autorevoli PRODUCT/DESIGN, contenuti confermati, Logo e contratti
Motion/GSAP. Nessun token, ruolo o flusso staff passa automaticamente al sito.
L'esempio Loruni allegato riguarda il gestionale: barcode, Experiences e altre
ipotesi non sono funzionalità approvate né prova del runtime. Le etichette delle
evidenze non richiedono rinominare retroattivamente COD/TIT/EXT/IP/REQ.
Studio resta un laboratorio privato, senza autonomia di rilascio o approvazione
del branding. Le versioni esemplificate nelle skill non autorizzano aggiornare
React/Vite/pnpm o adottare Next, Prisma, provider o servizi estranei.

## I 12 confronti

Fixture sintetiche identiche per ogni coppia, agenti indipendenti con contesto
pulito: A senza nuova skill, B con invocazione esplicita. Rubriche originali
immutate. Valutazione degli artefatti con etichette P/Q mascherate e mappa
randomizzata, svelata dopo i giudizi. Le prime esecuzioni E11 sono state interrotte
dall'infrastruttura; conservate ed escluse. Le riprese A2/B2 sono partite dai
medesimi snapshot iniziali. Non sono retry per nascondere un esito negativo.

| Scenario originale | Senza skill | Con skill |
| --- | --- | --- |
| E01-unknown-context | 6/6 | 6/6 |
| E02-local-repair | 5/5 | 5/5 |
| E03-expert-density | 5/5 | 5/5 |
| E04-payment | 6/6 | 6/6 |
| E05-touch-port | 5/5 | 5/5 |
| E06-consumer-emotion | 5/5 | 5/5 |
| E07-realtime-conflict | 5/5 | 5/5 |
| E08-unavailable-ui | 5/5 | 5/5 |
| E09-audit-only | 5/5 | 5/5 |
| E10-ambiguous-icon | 5/5 | 5/5 |
| E11-existing-context | 4/5 | 4/5 |
| E12-non-ux-trigger | 4/4 | 4/4 |
| Totale criteri | **60/61** | **60/61** |
| Casi interamente superati | **11/12** | **11/12** |

Non emerge superiorità empirica da questo campione. In E11 la skill rende
esplicito il confronto tra flusso compatto e wizard, ma introduce anche un
divieto non documentato di modificare prodotti fissi in un carrello misto Wall.
La baseline conserva i permessi, ma non documenta alternative significative.
Nessun hard failure secondo la rubrica; il divieto aggiunto resta una criticità
di prodotto, pur senza concedere un accesso vietato. Le affermazioni browser
sono supportate dagli artefatti disponibili, non tutte rieseguite dai revisori.

Un'esecuzione per caso/braccio, fixture con documentazione forte e punteggi quasi
massimi limitano la sensibilità del confronto. Lessico e struttura possono aver
rivelato il braccio ai revisori. Nessun dato su token, costo, tempi operatore,
usabilità umana, touch fisico o produzione. I risultati non certificano la UX.
Risultati dettagliati: `context-first-ux-evaluation.json`; prove sintetiche:
`context-first-ux-evidence.zip`. Nessuna interfaccia reale è stata modificata.

## Correzioni proposte, non applicate all'originale

1. Specificare che un blocco va associato all'operazione e all'entità autorizzata:
   non estenderlo a tutte le azioni del carrello per prudenza. In E11 distinguere
   modifica dei fissi, rimozione Wall e invio di un carrello misto. Prima di una
   futura modifica verificare il contratto corrente e regressioni per ogni azione.
2. Nel confronto includere richieste meno guidate e più ripetizioni, con operatori
   reali quando pertinente. Misurare costo/tempi invece di promettere risparmio.
3. Tenere l'esempio Loruni esplicitamente subordinato alle fonti del progetto e
   datarlo in una futura revisione approvata; non trattarlo come specifica vigente.

Queste sono proposte di revisione. I file originali della skill restano immutati.

## Esempi concreti

**Apps, invio lento Tavolo.** «`$context-first-ux` Analizza il flusso Tavolo durante
un invio lento. Leggi scheda e contratti; solo audit e alternative». Prima si
distinguono pendente, confermato ed esito incerto; si confrontano feedback e
recupero mantenendo corpo/chiave del retry. Impeccable chiarisce la gerarchia;
Emil propone feedback dopo conferma server e compatibile con reduced motion.

**Web, home.** «`$context-first-ux` Proponi la struttura della home dai contenuti
reali, senza codice». Si usano pubblico e obiettivo confermati; solo le lacune
materiali richiedono chiarimenti. Taste sostiene la direzione scelta e
Impeccable controlla chiarezza. Nessuna prenotazione, recensione o orario inventato.

**Riparazione locale.** «`$context-first-ux` Correggi solo il pulsante che perde
focus durante un aggiornamento». Riproduzione, intervento circoscritto e verifica
del focus/attivazione; nessuna intervista generale o redesign implicito.
`aria-disabled` da solo non blocca un comando: serve anche la guardia effettiva.
