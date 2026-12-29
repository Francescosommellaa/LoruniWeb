# File Upload in Studio

Il 28 dicembre 2026 il titolare ha approvato **solo Studio e contratto**. La [demo](../studio/FileUploadPage.tsx) e [FileUpload](../studio/FileUpload.tsx) appartengono alla build di Studio. Il sito resta statico e privo di caricamento. Non esiste un'opzione per attivarlo.

## Cosa succede sul dispositivo

Il selettore e il deposito usano la [stessa policy](../studio/upload-policy.ts). L'intero lotto viene rifiutato se un elemento non è ammesso. Si controllano il numero prima della lettura, la dimensione cumulata con gli allegati presenti, il nome semplice con una sola estensione, il MIME dichiarato e i primi 12 byte al massimo. Un file può superare questi controlli senza essere un'immagine valida. Nessun decoder viene eseguito sul contenuto.

Il campo nativo senza nome viene svuotato subito. Restano in memoria solo identificatore locale e metadati fino a rimozione, reset o uscita dalla pagina. Nessun allegato entra in FormData, nello storage o in un URL. La pagina impedisce l'apertura accidentale anche se il rilascio manca il bersaglio. Studio mantiene le direttive CSP `connect-src 'none'` e `form-action 'none'`.

| Proprietà | Contratto della simulazione |
| --- | --- |
| `mode`, `surface`, `size`, `fullWidth` | superficie, deposito o raccolta. Fondi light e dark. Taglie compact, default, touch e large. Larghezza piena predefinita. |
| `label`, `id`, `name`, `description` | Etichetta e istruzioni associate al comando. name identifica il pulsante, senza serializzare file o nomi. |
| `value`, `defaultValue`, `onValueChange` | Lista controllata o iniziale di UploadItem. Il chiamante ripristina il valore controllato. |
| `multiple`, `required`, `disabled`, `invalid`, `errorMessage` | Una sola scelta per default. Obbligatorietà della selezione locale, esclusione delle azioni e messaggio Field. La validità del campo non certifica il file. |
| `profile`, `accept` | Profilo obbligatorio. accept è una lista separata da virgole di estensioni puntate o MIME esatti. Un token sconosciuto o un jolly blocca la selezione. |
| `maxFiles`, `maxFileSize`, `maxTotalSize` | Solo restrizioni. Interi positivi, dimensioni in byte, 1 MB = 1 000 000 byte. |
| `showPreview`, `showFileSize`, `showProgress` | Anteprime attive di default in Raccolta. Solo gradienti fissi dei campioni approvati. Dimensione e indicatore indeterminato facoltativi. Nessuna percentuale simulata. |
| `uploadMode`, `onUpload`, `onCancel`, `onRetry`, `onRemove` | manual o auto solo sui campioni. Eventi locali senza trasporto. Un solo nuovo tentativo per l'errore temporaneo di esempio. Rimozione disponibile anche per le scelte locali. |

**File locale** → Selezionato → rimozione. Il contenuto non viene mai passato ai callback. **Campione** → Selezionato → Caricamento → Verifica → Approvato o Rifiutato. Annullato è terminale. Concludi simula la fine del trasferimento, Verifica richiede un esito distinto. Un rifiuto non offre Riprova. Il controllo simulato usa valori di esempio, mai attestazioni di un servizio.

## Condizioni bloccanti per un futuro caricamento reale

Tutte le protezioni seguenti sono **NON IMPLEMENTATE e NON VERIFICATE sul server**. I test del contratto non sbloccano la produzione. Riferimenti per il progetto futuro sono [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) e [privacy operativa](PRIVACY-OPERATIONS.md). Richiedere prima approvazione di infrastruttura, costi, finalità, base, accessi, fornitori, tempi di conservazione, cancellazione e recupero. Nessun invio a servizi di analisi esterni senza autorizzazione.

| Fase | Controllo obbligatorio e prova negativa sul backend |
| --- | --- |
| Accesso | Autenticare e autorizzare utente, operazione e singolo oggetto, inclusi stato, lettura, anteprima, annullamento e rimozione. CSRF dove applicabile. Negare anonimo, altro proprietario e token assente, scaduto o errato. |
| Ingresso | Il server sceglie il profilo e limita frequenza, concorrenza, byte in streaming, tempo, CPU, memoria, spazio e output decodificato. Bloccare anche senza Content-Length, su lotti paralleli e retry. Massimo 10 file e 50 MB per operazione. |
| Quarantena | Prima della disponibilità scrivere solo in area privata non eseguibile fuori dalla web root. Identificatori opachi generati dal server e creazione esclusiva. Mai usare il nome originale come percorso. Negare traversal, nomi ambigui e collisioni. |
| Formati | Verificare insieme estensione normalizzata, MIME effettivo, firma binaria e struttura completa. Rifiutare formati non elencati, misti, mascherati, corrotti o ambigui, inclusi SVG, HTML, XML, script, eseguibili, archivi e Office. |
| images | Solo JPEG (.jpg o .jpeg), PNG e WebP entro 10 MB e 25 milioni di pixel. Decodifica e ricodifica in isolamento con rimozione dei metadati superflui. Negare output non valido e risorse esaurite. |
| documents | Solo PDF entro 20 MB e 100 pagine. CDR obbligatoria e verifica del risultato ricostruito. Rifiutare pagine in eccesso e CDR assente, fallita o inconcludente. |
| attachments | Unione dei due profili con tutti i vincoli specifici. Se manca CDR i PDF rimangono esclusi. Nessun parametro client può ampliare la policy. |
| Verdetto | Antimalware obbligatorio e controlli vincolati all'oggetto e alla versione esatta. Errore, timeout, servizio indisponibile o risposta incompleta impediscono la promozione. Provare che anche a trasferimento completo il file resta privato e inaccessibile. |
| Consegna | Rendere disponibile solo il derivato sanificato e approvato dopo nuova autorizzazione. Anteprime raster sicure, niente rendering attivo o apertura automatica. Impedire accesso diretto e sostituzione tra verifica e consegna. |
| Chiusura | Annullare la lavorazione e revocare l'accesso, ignorare esiti tardivi. Retry limitati e idempotenti solo per guasti recuperabili. Verificare su storage reale la pulizia dopo interruzioni, scadenze, scarti e annullamenti, comprese copie e blocchi previsti. |

Prima di qualunque rilascio reale servono prove di integrazione e isolamento su ambiente autorizzato, evidenze di cancellazione e approvazione esplicita. In caso di dubbio mantenere il blocco.
