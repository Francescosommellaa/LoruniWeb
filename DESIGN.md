# Design System LoruniWeb

## Ricerca nello Studio

30 dicembre 2026 · In Cerca distingui i gruppi con titoli Label L nel colore pieno del testo e con più spazio fra le sezioni. A sinistra di ogni risultato usa un’icona funzionale legata alla destinazione. Riusa la stessa icona per la stessa funzione in guide diverse. Mantieni ordine, nomi e percorsi del catalogo. Applica gli stati delle [righe di navigazione](#navigationlink).

29 dicembre 2026 · La ricerca in testata sostituisce l’indice interno di Button. Mostra le pagine dello Studio e le nove sezioni Button come collegamenti raggruppati. Filtra localmente, senza registrare o inviare le parole. Mantieni i collegamenti diretti, il focus sulla destinazione e la cronologia.

## Tema dello Studio

29 dicembre 2026 · Su richiesta del titolare, lo Switch a tre posizioni accanto a Studio cambia l’intera interfaccia. Sistema segue il dispositivo ed è la scelta iniziale. Chiaro e Scuro restano memorizzati nello stesso browser anche dopo la ricarica. Selezionare Sistema cancella la preferenza manuale, anche quando il fondo resta uguale. Usa gli stessi esempi nei due temi, senza pannelli scuri fissi o selettori locali. Verifica [Disabled](#disabled) in entrambi i temi. Conserva valori e posizione. Usa Brand nel tono adatto. Campioni e illustrazioni mantengono i colori che illustrano.

Il 26 dicembre 2026 il titolare ha scelto l’export Figma e i loghi forniti per il sito. Il contratto riguarda la base grafica della home corrente, delle informative, del consenso e di `/logo/`. Contenuti e pubblicazione restano separati.

## Icone ufficiali

29 dicembre 2026 · Il titolare ha fornito [140 SVG per azioni, contatti e social](src/icons/README.md). Usa il file originale della variante scelta e `createLoruniIcon` per integrarla nei controlli o nelle pagine. Mantieni i colori dell’illustrazione anche in `mono`. Scegli una variante leggibile sul fondo e in tutti gli stati previsti. Per un’icona decorativa lascia il nome al controllo. Per un’immagine autonoma significativa usa `aria-label`. Il marchio resta affidato a `Brand`.

## Motion System

1 gennaio 2027 · Regola permanente del titolare. Ogni animazione del Design System usa le [primitive e i parametri comuni](docs/MOTION.md#motion-system). Lo Studio mostra gli stessi componenti del prodotto. Le varianti conservano scopo, direzione, enfasi e tempi approvati. Documenta le differenze deliberate e controlla i fotogrammi durante l’interazione.

## Stili condivisi

1 gennaio 2027 · Prima di scrivere stili per il sito o per lo Studio, verifica se esiste già un componente o un comportamento approvato. A parità di funzione riusalo, inclusi stati, animazioni e microinterazioni. Chiedi prima il permesso esplicito del titolare per simularlo con stili locali, modificarlo, sostituirlo o crearne una variante. La richiesta di una nuova pagina o di un esempio non autorizza queste eccezioni.

Il nome della famiglia cromatica è **Vermilion**. Mantieni questo nome anche nei testi in italiano.

### Gerarchia dei colori per i nuovi componenti

29 dicembre 2026 · Regola confermata dal titolare per ogni nuovo componente, variante ed esempio dello Studio. **Gli accenti Vermilion, sommati tra tutti i componenti, devono restare entro circa il 10% del peso visivo dell’intera pagina.** Anche una pagina senza Vermilion è coerente.

1. **Parti da Neutral** per testo, superfici e componenti ordinari. Usa Earth 500 come supporto. Usa Neutral anche per le iniziali, i segni delle griglie e i bordi delle scelte selezionate a riposo. Preserva i colori semantici, il focus, gli stati Disabled e le interazioni approvate.
2. **Scegli cosa deve risaltare.** Riserva Vermilion 500 e le sue tonalità a un accento necessario. Se manca un motivo preciso, omettilo. Button, ActionButton e SplitButton ordinari partono da Secondary. Scegli Primary esplicitamente per l’azione principale della pagina o del dialogo aperto.
3. **Verifica la pagina composta prima di consegnare.** Affianca il componente agli altri e ripetilo come nell’uso reale. Controlla in chiaro e scuro, su desktop e mobile, anche più selezioni o indicatori in attesa. Considera insieme Earth 200 (Action Primary), tinte e gradienti che richiamano Vermilion. Se gli accenti ripetuti competono con l’azione principale, correggi lo stile predefinito anche sotto il 10%.

Dopo la build dello Studio esegui [il controllo dei colori](scripts/check-page-colors.mjs) con `node scripts/check-page-colors.mjs <percorso-playwright>`. Verifica Panoramica e la [pagina composta](scripts/page-colors.tsx) a 1440, 390 e 320 px nei due temi. La stima dei pixel caldi vale per queste due scene senza fotografie. Per un componente assente dalla prova, verifica direttamente la pagina che lo contiene.

### Token e stili

La fonte è [design-tokens.tokens.json](design/design-tokens.tokens.json). Il CSS generato è caricato anche senza JavaScript. I percorsi diventano nomi CSS in minuscolo con trattini. Le variabili semantiche puntano alle primitive con `var()`. L’azione Danger è esclusa, i colori di stato rimangono disponibili.

```css
.example {
  color: var(--colori-semantici-ui-text-primary);
  background: var(--colori-semantici-ui-surface-default);
  padding: var(--dimensions-spacing-16);
  border-radius: var(--dimensions-radius-m);
  box-shadow: var(--effect-shadow-low);
  font: var(--font-ui-body-m);
}
```

Per uno stile completo usa ad esempio `className="type-ui-label-m"` (Arimo) o `className="type-brand-editorial-m"` (Instrument Serif corsivo). Gli stili `font` riusano i campi `typography`. Le grandezze scalabili sono in rem su base 16. Layout, ritaglio delle fotografie, velature di contrasto e movimento rimangono responsabilità del componente. Per i fondi usa ad esempio `background-image: var(--gradient-gradients-linear-1)`. Il radiale usa il centro CSS predefinito perché l’export non dà centro o assi e CSS non prevede una rotazione radiale.

### Confronto tra famiglie

29 dicembre 2026 · A parità di funzione, taglia e fondo, confronta anche gli stati intermedi. Le [20 schede verificate](docs/DESIGN-SYSTEM-AUDIT.md) comprendono controlli nativi, superfici composte e scene. La [grammatica del movimento](docs/MOTION.md#famiglie-di-movimento) distingue ciò che può muoversi dall’area che riceve il gesto.

- Azioni e percorsi con superficie condividono la geometria di `ControlSurface`. Mantieni separati [Button, Link e NavigationLink](#comandi-riferimenti-e-percorsi). Nel confronto su scuro Ghost, Outline e i percorsi trasparenti con dimensione o sola icona disponibili conservano l’inchiostro chiaro anche quando l’Onda lascia intravedere il fondo. Per questi controlli usa Neutral 800 al passaggio ed Earth 800 per il feedback di pressione. Conserva il taglio dell’Onda dove previsto. Solo Outline mostra il bordo. Non applicare questi colori al Disabled, alle voci di menu senza superficie o alle superfici piene.
- Nei campi a riga singola `Field.css` associa altezza e icona. A 32, 40, 48 e 56 px corrispondono icone da 16, 20, 24 e 24 px. Misura Spacing 12 dal **bordo interno** all’icona iniziale o al testo senza icona. Lascia Spacing 8 fra icona iniziale e testo. Il valore usa Body M, l’etichetta Label M e le indicazioni Body S. Il simbolo di apertura ha il centro a mezza altezza dal bordo finale anche quando l’intera superficie apre il menu. Conserva indipendente il comando Cancella.
- Quando il messaggio è già noto, riserva anche le righe che occuperà a capo. Checkbox usa `validation={{ state: 'neutral', reserve: feedback }}` in Field. Nel gruppo la stessa regola di RadioGroup conserva l’ingombro dell’avviso. Mostra e associa ciascun messaggio solo in presenza del relativo errore. Per testo variabile resta il minimo di una riga, con crescita libera. Non aggiungere spazio alle scelte semplici.
- Confronta il profilo e l’ombra sul livello che li disegna. La superficie Sospesa usa High, il cursore mobile degli slider usa Low. Per Switch vedi [Scatto](#switch-scatto). Per il focus conserva il contorno indipendente dall’ombra. Dal 30 dicembre 2026 (#297) ogni menu segue il tema locale del controllo che lo apre, come il calendario di Date Picker. Includi pannello, opzioni, scelta, focus, stato disabilitato, campo di ricerca e barra di scorrimento. Su scuro usa Brand Dominant, testo inverso e Vermilion 200 per la selezione nei picker. Conserva contrasto, altezza, ombra e movimento.

### Disabled

31 dicembre 2026 · #310. Per File Upload interamente disabilitato usa la stessa palette e le stesse verifiche di Input definite in #297. Includi il testo del comando, le istruzioni, il contatore e le icone di Superficie, Deposito e Raccolta. Mantieni il bordo tratteggiato di Deposito con la tinta del testo disabilitato. Il limite di file e il controllo della firma sono stati distinti. Se è bloccata solo la scelta, mantieni leggibili i dati dei file e disponibili le azioni consentite.

31 dicembre 2026 · #311. Per [Slider e RangeSlider](#rangeslider-superficie) disabilitati usa il fondo di Input per traccia e cursori e la tinta di Link Disabled per il riempimento. Vale anche per Slider in Video. Le tinte esatte sostituiscono le soglie di contrasto tra tracce e tra riempimento e cursori solo per questi stati. Restano valide le verifiche di testi, valori esterni e Switch.

30 dicembre 2026 · #297. Il titolare estende la palette di Input e Number Input ai campi interamente disabilitati di Select, Textarea, Combobox, MultiSelect, Date Picker e Time Picker. La regola comune sostituisce la limitazione di #273. Confronta ciascun campo direttamente con Input, compresi valore, segnaposto, icone, frecce e contatori. Usa `--disabled-label` (#BDBDBE su chiaro, #454548 su scuro, GrayText in colori forzati) e gli stessi fondi (#F6F6F6 su chiaro e #252529 su scuro). Controlla tinte esatte, fondo meno marcato rispetto alla pagina e distinzione di almeno 3 a 1 dal valore attivo al posto delle soglie di 4,5 e 1,25 a 1 per lo stato interamente disabilitato. Mantieni almeno 4,5 a 1 sul valore attivo. Conserva le regole delle singole opzioni di menu, dei comandi bloccati separatamente, del caricamento e della sola lettura.

30 dicembre 2026 · #290. Il titolare estende a Number Input interamente disabilitato la palette di Input. Valore, segnaposto, unità, divisori e comandi di entrambe le modalità usano `--disabled-label`, compreso GrayText nei colori forzati. Per il campo e i due pulsanti esterni del Contatore usa gli stessi fondi attenuati di Input. I comandi interni restano trasparenti. Per il campo interamente disabilitato le tinte esatte, il fondo meno marcato rispetto alla pagina e la distinzione di almeno 3 a 1 dal valore attivo sostituiscono le soglie di 4,5 e 1,25 a 1.

30 dicembre 2026 · #290 e #294. Applica la tinta Disabled a ogni passo bloccato. Al minimo disabilita il meno, al massimo il più. In sola lettura o quando nessun passo è possibile, attenua entrambi i pulsanti. In Contatore attenua anche il loro fondo, in Superficie mantienilo trasparente. Solo per i passi bloccati verifica la tinta esatta e almeno 3 a 1 rispetto all’icona disponibile al posto dei 4,5 a 1 sul fondo. Ripristina ogni comando appena il passo torna possibile. Conserva il contrasto del numero, la selezione e la copia in sola lettura, le unità e l’eventuale direzione consentita.

29 dicembre 2026 · #273. Il titolare estende la tinta esatta di Link e Label al solo Input disabilitato, compresi i suoi segmenti. Per valore, segnaposto, parti fisse, icone e divisori usa `--disabled-label` (#BDBDBE su chiaro, #454548 su scuro, GrayText in colori forzati). Usa Neutral 100 su chiaro e Brand Dominant all’80% con Text Secondary al 20% su scuro. Per questo stato le tinte esatte sostituiscono le soglie di 4,5 e 1,25 a 1. Conserva le soglie per gli altri controlli, i campi disponibili e la sola lettura.

29 dicembre 2026 · #247. Il titolare ha esteso a tutto il design system la regola di Fieldset. Vale anche per i nuovi componenti e per le singole opzioni di un gruppo. Usa l’attenuazione selettiva definita in [disabled.css](src/styles/disabled.css).

- Per testi esterni disabilitati, legende, etichette, descrizioni, suggerimenti, valori e contatori esterni usa `--disabled-label`, che segue [Link Disabled](#link) sulla superficie locale. Su chiaro usa Border Subtle (#BDBDBE), su scuro Text Secondary (#454548), con colori forzati GrayText. Per questi testi verifica la tinta esatta e almeno 3 a 1 rispetto al testo attivo corrispondente. Il contrasto sul fondo scende sotto 4,5 a 1. Conserva almeno 4,5 a 1 per il testo attivo. Se è bloccata una sola voce, mantieni leggibili e attivi titolo del gruppo e altre voci.
- Nello Studio mostra soltanto gli esempi bloccati nella sezione Disabilitato. Usa le demo disponibili già presenti nella scheda per il confronto. Riserva alle prove isolate le copie attive, le coppie a parità di contenuto e i controlli usati solo per riattivare un esempio. Verifica valori, selezioni, icone, misure e passaggi di stato su entrambi i fondi. Mantieni le funzioni reali degli esempi di selezione parziale.

- Usa i ruoli di `src/styles/disabled.css` derivati dai token Figma. Attenua etichetta, suggerimenti, valori, contatori, icone e bordi esistenti. Riduci il contrasto dei riempimenti che già esistono, togli il rilievo delle ombre. Conserva segni, selezioni, posizioni, geometria e contenuti. Niente sfondi dedicati, opacità d’insieme, lucchetti, simboli aggiunti, veli, trame o sfocature.
- Ghost e Outline restano trasparenti, solo Outline conserva il bordo. I comandi interni trasparenti e le voci non selezionate nei menu flottanti mantengono il fondo sottostante. Dal 30 dicembre 2026 (#305) una voce a scelta singola confermata e bloccata conserva il fondo invertito della scelta, con il testo Disabled dell’opzione. Per la scelta multipla segui [MultiSelect](#multiselect). In colori forzati usa GrayText sul fondo della lista e un contorno Highlight da 2 px. Se è indisponibile una sola azione, come un passo al limite, attenua solo quel comando. Mantieni le azioni ancora ammesse.
- Preferisci disabled nativo, fuori da Tab e dai dati del modulo. Per aria-disabled impedisci l’azione anche da tastiera e conserva il focus visibile quando previsto. Nessuna risposta a passaggio, pressione, trascinamento, ripetizione o rilascio, anche al cambio di stato durante il gesto. Conserva Cursor Disabled, il fallback nativo e i colori di sistema in colori forzati.
- Read-only conserva focus, selezione e copia. Loading comunica l’attesa e mantiene il comportamento di focus del componente. Conferma, errore, selezione e stato vuoto restano distinguibili. Preserva stile, animazioni e interazioni degli stati disponibili.

29 dicembre 2026 · #143. Per le azioni disabilitate il titolare ha scelto di privilegiare la distinzione dal comando disponibile. Verifica le tinte esatte al posto del minimo di 4,5 a 1 sul fondo per questi soli stati di Button, Link, NavigationLink e Collapse e per le singole icone bloccate dello [Switch a tre scelte](#switch-scatto). Applica la regola del fondo locale anche nei componenti che li includono, come Banner.

- Azioni trasparenti · Usa [Link Disabled](#link) su testo, icone, eventuale linea e bordo Outline. Mantieni almeno 3 a 1 fra testo disponibile e disabilitato. Verifica la trasparenza e l’assenza del bordo su Ghost.
- Azioni piene · Primary usa Vermilion 100 sul fondo e una miscela sRGB di Earth 200 al 40% e Neutral 400 al 60% per testo e icone. Secondary usa Neutral 400 sul fondo e Neutral 500 al 75% con Neutral 600 al 25% per testo e icone. Mantieni almeno 1,25 a 1 tra i riempimenti disponibili e attenuati.

Dopo la build esegui `node scripts/check-disabled-colors.mjs <percorso-playwright>` e `node scripts/check-disabled-pointer.mjs <percorso-playwright>`. Per i contenuti interni dei campi e i segni, salvo i campi e gli stati esplicitamente elencati sopra, mantieni almeno 4,5 a 1 sul fondo effettivo, 1,25 a 1 tra riempimenti disponibili e attenuati. Per le opzioni mantieni almeno 3,5 a 1 sul fondo e 4 a 1 rispetto alla voce disponibile. Per Switch valgono anche le soglie specifiche. Confronta visivamente i componenti e segnala al titolare le ambiguità prima di introdurre eccezioni.

## Materiali

29 dicembre 2026 · Il titolare ha scelto Materiali al posto di Ombre in Panoramica e Fondamenti. Come in [Geist](https://vercel.com/geist/materials), scegli il materiale in base alla posizione del contenuto. Importa `src/styles/materials.css` insieme al Design System. Una sola classe combina fondo, bordo, raggio e ombra. Mantieni sul componente semantica, focus, posizione e ordine di sovrapposizione.

| Famiglia | Classi in ordine di profondità | Uso |
| --- | --- | --- |
| Superficie | `material-base`, `material-small`, `material-medium`, `material-large` | Contenuti nel flusso della pagina, dal solo bordo alla scheda in evidenza. |
| Fluttuante | `material-tooltip`, `material-menu`, `material-modal`, `material-fullscreen` | Contenuti sopra la pagina, dal suggerimento al pannello a tutto schermo. |

La scala Loruni mantiene Low per Medium e High per Menu sul fondo chiaro. Gli altri livelli compongono i neutri e i raggi Loruni senza cambiare l’export Figma. Sul fondo scuro aumenta il contrasto di fondo, profilo e ombra. I controlli esistenti conservano la propria geometria e i propri stati.

## Geometria

28 dicembre 2026 · La taglia geometrica segue il token di altezza del controllo. La tabella usa la base di 16 px. Per nuovi controlli rettangolari usa `data-control-height` con il nome del livello in minuscolo. La regola condivisa in `src/styles/geometry.css` applica il raggio senza imporre dimensioni.

| Control Height | Altezza | Radius | Raggio |
| --- | ---: | --- | ---: |
| Compact | 32 px | M | 8 px |
| Default | 40 px | L | 12 px |
| Touch | 48 px | L | 12 px |
| Large | 56 px | XL | 16 px |

Button, NavigationLink e Input traducono Small, Medium e Large in Compact, Default e Touch. Quando il controllo passa al minimo touch passa anche al suo raggio. Input conserva la propria altezza. Textarea resta Touch durante la crescita. Il testo su più righe e le etichette delle direzioni non cambiano livello.

Per profili paralleli somma al raggio interno il padding e l’eventuale bordo esterno. Partendo dall’esterno sottrai la stessa distanza, fino a zero. Il selettore Studio/Sito web mantiene XL all’esterno, Spacing 8 e M all’interno. Una maschera a filo eredita il raggio. Una maschera dentro il bordo sottrae lo spessore. Nei gruppi arrotonda solo gli angoli esposti. Mantieni liberi i contorni di focus.

Una scheda usa XL e allinea il profilo della copertina a quello del focus anche quando passa a L su mobile. Contenuti indipendenti, testo, indicatori, cerchi, capsule e barre native conservano la propria geometria. Verifica le taglie, le maschere e le eccezioni con `node scripts/check-geometry.mjs <percorso-playwright>` dopo le due build.

## Impulso Soft

29 dicembre 2026 · #273. Il titolare richiede un focus neutro in tutto il sito e nello Studio. Per il contorno, l’impulso, le opzioni percorse da tastiera e i campioni usa Neutral 950 (#1D1D21) sulle superfici chiare e Neutral 50 (#FAFAFA) sulle scure. Conta la superficie locale, anche per menu e modali. Nessun Vermilion per il focus. Mantieni Border Strong continuo, distante Spacing 2 dal controllo. Il contorno segue i raggi del componente. Mantieni liberi almeno 4 px attorno al controllo per non tagliare il segno.

Usa elementi interattivi nativi e un nome accessibile. Per tutti i campi segui la distinzione di Filtri. Con mouse, penna o tocco, anche tramite etichetta o comando di apertura, mantieni il focus nativo senza anello esterno né impulso. Nelle superfici di scrittura indica il controllo attivo con un bordo grigio e una fascia tenue di Spacing 2 lungo il perimetro. Nei campi divisi il bordo è unico. Conserva errori, conferme e selezioni. Scrivere dopo il clic non attiva l’anello. Con Tab, Maiusc + Tab o navigazione da tastiera conserva Impulso Soft. In colori forzati conserva il contorno di sistema anche al clic. Mantieni la distinzione fra focus, selezione e pressione anche sulle altre azioni.

Alla prima apertura della ricerca integrata, la finestra e il cursore indicano già dove scrivere. Mantieni il focus senza una cornice interna aggiuntiva. Al ritorno con Tab o le frecce indica il campo solo con il colore neutro del separatore già presente sotto la barra, senza cornice o impulso. Mantieni il contorno sui comandi e sui risultati. In colori forzati usa Highlight anche sul campo. I titoli di sezione raggiunti da un collegamento ricevono il focus per la lettura senza apparire comandi. L’apertura del banner cookie rispetta la navigazione già iniziata tra i suoi pulsanti.

Lo stile condiviso di `src/components/ImpulsoSoft.css` segue `:focus-visible` e distingue l’attivazione da puntatore nei campi. `ImpulsoSoft` si monta una volta per applicazione. Non richiede una classe sui singoli controlli. Vedi [Movimento](docs/MOTION.md#impulso-soft) per durata, interruzione e alternative accessibili.

## Tooltip

29 dicembre 2026 · [Tooltip](src/components/Tooltip.tsx) aggiunge una descrizione breve a un controllo che accetta `aria-describedby`. Conserva il nome del pulsante e i riferimenti precedenti. Per un’icona usa Button con `aria-label`. Usa il materiale Fluttuante Tooltip e Body S. Conferma, avviso ed errore abbinano il testo a un segno nei colori semantici. Lascia azioni e informazioni indispensabili nella pagina.

Su indicazione del titolare, lato e allineamento sono automatici. Prova prima sopra, poi sotto e ai lati. Mantieni liberi gli altri pulsanti e orienta la punta verso il comando. Se tutti i lati sono occupati, cerca spazio sopra il gruppo. Al limite superiore dello schermo, se manca anche quello spazio, cerca sotto il gruppo. Ricalcola la posizione durante lo scorrimento e al ridimensionamento.

Nello Studio i comandi con sola icona mostrano il proprio nome con Tooltip. Lo stesso componente sostituisce i suggerimenti nativi di tema, Feedback, Breadcrumbs e punti di stato isolati. Conserva il nome accessibile anche a suggerimento chiuso. Se la pagina fornisce già una descrizione esplicita, mostra solo quella. I comandi Disabled restano senza risposta al passaggio e al tocco.

## Toast

31 dicembre 2026 · [Toast](src/components/Toast.tsx) conferma un esito senza interrompere la pagina. Ogni apertura, anche dallo stesso comando, aggiunge una carta in primo piano in basso a destra. Le precedenti risalgono e arretrano leggermente. Sovrapponi solo i bordi, lasciando leggibili i messaggi e raggiungibili tutti i comandi. Se manca spazio, consenti di scorrere la pila. Nessuna scadenza o sostituzione automatica. La X chiude solo la sua carta. Esc chiude quella con il focus o, in assenza di focus nella pila, la più recente. Mantieni la precedenza di menu e dialoghi.

Usa il materiale Fluttuante Menu di Loruni e testo Body M. Su schermi stretti lascia andare a capo testo e azione. Conferma, avviso ed errore abbinano il testo a un segno distinto nei colori semantici di stato. Usa Link per un riferimento, Button per un’azione facoltativa e Action Button per chiudere. Mantieni nella pagina le istruzioni indispensabili.

## Error

29 dicembre 2026 · [Error](src/components/Error.tsx) resta accanto alla risorsa che non si è caricata. Indica cosa manca e come proseguire. Per validare un campo usa Field. Per comunicare un esito usa Toast. Il cerchio di avviso di Field e il testo condividono la tinta semantica Error, anche su scuro. Allinea il simbolo alla prima riga. A Body S, M e L corrispondono le icone S, M e L. La taglia predefinita è Medium.

L’etichetta iniziale «Errore» può indicare la sezione o essere omessa quando il messaggio basta. Per un errore di sistema passa un messaggio pubblico e un riferimento stabile in `error`. Mostra il riferimento solo su richiesta con Collapse Small. Lascia al contesto l’annuncio degli aggiornamenti e il comando per riprovare.

29 dicembre 2026 · La variante `card` di Error sostituisce un contenuto non disponibile. Centra il simbolo, un titolo che identifica il problema e una descrizione su Materiale Base con le tinte dello stato Error. Scegli il livello del titolo secondo la pagina. Aggiungi un Button solo se offre una via di recupero concreta. Se il caricamento è riuscito e la lista è vuota, usa Empty State.

## Banner · Immersiva

31 dicembre 2026 · #325 aggiorna #316. Su richiesta del titolare usa fondi pieni in entrambi i temi. In chiaro usa Surface Default (#FAFAFA) e Text Primary, in scuro Brand Dominant (#1D1D21) e testo inverso. Bordo sottile e Radius Card. Il fondo rimane uniforme al passaggio del puntatore. Il cambio di tema conserva contenuto, visibilità e stato dei comandi.

Con `disabled` sul Banner blocca anche la chiusura. L’intera nota segue Input disabilitato. Usa #F6F6F6 con #BDBDBE sul chiaro e #252529 con #454548 sullo scuro. Applica la tinta del testo anche a icona, comandi e collegamenti. Verifica almeno 3 a 1 rispetto al testo attivo corrispondente e GrayText in colori forzati. Nella demo dedicata mostra questo blocco completo. Con il solo `action.disabled` applica le regole del comando, lasciando leggibili i contenuti e disponibile la chiusura.

Il Banner è una nota con titolo obbligatorio. Descrizione, icona decorativa, azione e chiusura sono facoltative. Usa Icon Circle neutro per distinguere il simbolo dal testo. Per il comando usa Button Outline in entrambi i temi, anche in Disabled. Small, Medium (predefinita) e Large seguono le taglie di Button. Lascia andare a capo il contenuto e porta l’azione su una riga propria quando manca spazio.

Solo i comandi ricevono il gesto. Usa Button per un’azione, NavigationLink per un percorso interno e Link per una destinazione esterna, anche in Disabled. La chiusura è un ActionButton indipendente con `action="close"`. Senza `visible` il Banner gestisce la propria chiusura. Con `visible` il chiamante aggiorna la visibilità e gestisce il ritorno del focus. Solo il comando di chiusura invoca `onDismiss`. Nessun timer.

## Badge

29 dicembre 2026 · [Badge](src/components/Badge.tsx) è un’etichetta di testo o un numero, senza azione o focus propri. Per una destinazione interna includila in NavigationLink insieme al testo del percorso. Per annunciare un cambio di stato usa un `output` nel contesto che lo richiede. Per il solo punto usa Status Dot. La variante del marchio omonima resta in Brand.

Usa Neutral per le categorie, Earth 300 e Vermilion 100 per l’accento e le coppie semantiche Info, Success, Warning ed Error per gli stati. Con `solid` il fondo acquista peso. Su scuro la versione tenue riprende la miscela di Toast per il testo. Conserva almeno 4,5 a 1 tra testo e fondo. Small, Medium e Large usano Label S, M e L in capsule Full da 20, 24 e 32 px alla base di 16 px. Una sola icona decorativa precede il testo di Spacing 4. Con `circularIcon` riduci di Spacing 4 il rientro iniziale del simbolo.

## Icon Circle

30 dicembre 2026 · [IconCircle](src/components/IconCircle.tsx) mette in risalto un simbolo su un disco. A Small, Medium e Large corrispondono diametri di 32, 40 e 48 px con icone di 16, 24 e 32 px. Il margine di Spacing 8 riserva lo spazio della tinta anche in una riga di icone. Usa Medium come base e Large per l’avviso nella card Error.

Parti da Neutral. Per uno stato usa Info, Success, Warning o Error. Il fondo pieno distingue la scelta anche in scala di grigi. L’icona è decorativa quando il testo o il controllo hanno già un nome. Per un simbolo autonomo passa `aria-label`. Lascia il gesto, il focus e il bersaglio al controllo esterno. Conserva i colori fissi degli originali Loruni.

La forma del simbolo dà significato a Icon Circle. In Feedback una faccina rossa esprime un giudizio negativo anche se l’invio riesce. Per indicare la fase o l’esito di un’operazione usa [Status Dot](#status-dot). I due componenti condividono i colori semantici e mantengono distinti nomi, misure e movimento.

30 dicembre 2026 · Nei Toast di conferma, avviso ed errore usa Small accanto al messaggio. Sopra il titolo usa Large per il segnalibro dei preferiti vuoti e per la conferma dopo Riprova. In File Upload usa Medium sopra le istruzioni di Deposito e nello spazio della miniatura in Raccolta. Mantieni neutro il simbolo del file finché non c’è un errore o un rifiuto. Lascia senza disco i simboli in linea nei campi, nelle righe di testo e nei comandi compatti.

## Status Dot

29 dicembre 2026 · [StatusDot](src/components/StatusDot.tsx) indica la fase o l’esito di un’operazione. Il punto misura Spacing 8 e usa il raggio Full. In coda, In corso, Pronto ed Errore usano rispettivamente Warning, Info, Success ed Error. Annullato è neutro ed Eliminato è un anello. Sul fondo scuro usa la miscela di Toast. Mostra il nome in Body S con `label` quando lo stato è indispensabile. Il punto isolato ha un nome accessibile, con `decorative` lo fornisce il testo adiacente.

## Avatar

29 dicembre 2026 · [Avatar](src/components/Avatar.tsx) identifica chi firma una recensione. Il cerchio usa Control Height Default (40 px), Radius Full e Label M. Per le iniziali usa Neutral 950 su Neutral 200 in chiaro e Neutral 50 su Neutral 800 in scuro. Ritaglia la foto al centro senza deformarla. Mantieni le iniziali del primo e dell’ultimo nome durante l’attesa e in caso di errore. Accanto al nome visibile usa `decorative`. Da solo, l’avatar ha il nome della persona. Nessuna azione sul cerchio.

## Video

29 dicembre 2026 · [Video](src/components/Video.tsx) presenta filmati brevi senza audio. Usa una copertina locale in 16∶9 con Radius L e conserva l’intero fotogramma. Descrivi l’azione in `label`. Sotto l’immagine usa Button per avvio, pausa e schermo intero dove disponibile, Slider per la posizione e Label S con cifre tabulari per il tempo. Riserva la barra al filmato. Con `controls={false}` fornisci un comando esterno sempre raggiungibile che usi l’azione corrente e `toggle`.

## Shaker

29 dicembre 2026 · [Shaker](src/components/Shaker.tsx) indica una breve attesa di durata incerta dopo un’azione. Usa le icone S, M, L e XL con `size` pari a `small`, `medium` (predefinita), `large` e `xl`. Riserva XL alla visualizzazione autonoma. Lo shaker Parisienne eredita il colore del testo. Usa `label` per descrivere l’operazione, oppure `decorative` se un messaggio di stato la annuncia già. In Button e Action Button usa `loading`, che mantiene le tre misure dei controlli, il nome, il focus e il blocco degli invii.

31 dicembre 2026 · #308. Con `loading` esplicito in Select, Combobox e MultiSelect disabilita campo e freccia, chiudi il menu e impedisci la cancellazione. Mostra lo shaker al posto dell’icona iniziale. Mantieni dimensioni, selezione, conteggio, `aria-busy` e messaggio di stato accessibile. Riabilita il comando a caricamento finito se disponibile. Durante una ricerca remota avviata digitando in Combobox lascia correggere il testo e scarta le risposte superate.

29 dicembre 2026 · In File Upload mostra lo shaker durante la lettura della firma e, con `showProgress`, nel trasferimento simulato. Verifica richiede un comando, quindi lo shaker si ferma prima. Skeleton riserva lo spazio dei contenuti, Misura rappresenta un valore e il cursore Loading conserva la clessidra.

## Empty State

29 dicembre 2026 · Quando la lista è pronta e vuota, spiega che cosa manca e come far comparire il primo elemento. Se è un filtro a escludere tutti i risultati, lascialo a disposizione. Durante l’attesa usa Skeleton. Distingui sempre un errore di caricamento da un risultato vuoto.

[EmptyState](src/components/EmptyState.tsx) centra titolo e descrizione sulla superficie che li ospita. Scegli il livello del titolo nella gerarchia di pagina. L’icona è decorativa. Lascia libero lo spazio delle azioni se non c’è un passo utile. Altrimenti usa un solo Button principale e, se serve, un Link di approfondimento. Gestisci i risultati e il focus nel chiamante. Per i filtri mantieni una regione di aggiornamento cortese durante il cambio.

## Skeleton

29 dicembre 2026 · Riserva lo spazio di un contenuto asincrono solo se ne conosci la struttura. Usa `width` e `height` per dati ancora assenti, oppure `loading` per conservare la misura di un contenuto già montato. Il fondo usa il tratto dei Materiali. `rounded` segue Radius M, `pill` Full e `squared` None. Le sagome sono decorative e inerti. Lascia i comandi all’esterno, segnala l’attesa sul gruppo e sostituisci le sagome anche in caso di errore o risultato vuoto. Per azioni già avviate resta valido lo shaker di Button.

## Destructive Action Modal

29 dicembre 2026 · Come in Modal, conserva lo spazio della barra già presente quando blocchi la pagina. Se manca altezza, fai scorrere in Brace tutto il modulo, compreso l’avviso finale. Il campo di conferma riceve il focus iniziale.

29 dicembre 2026 · Usa [DestructiveActionModal](src/components/DestructiveActionModal.tsx) per azioni che meritano una pausa, come eliminare una ricetta o nascondere una voce della carta per tutti. Il titolo identifica l’azione e coincide con il testo di Button Primary. La descrizione nomina l’elemento e le conseguenze. Riserva la fascia Error con icona decorativa alle sole azioni irreversibili. Usa Materiale Modal, Input, Button Secondary per annullare e Impulso Soft. Sotto 24 rem disponi i pulsanti a tutta larghezza nello stesso ordine.

Il chiamante controlla apertura, attesa ed esito. Scegli una frase univoca, visibile e su una riga. Mantieni la stessa risorsa durante la conferma. Solo la corrispondenza esatta abilita Invio e il comando primario. Durante l’attesa impedisci modifiche, chiusura e invii ripetuti. Su errore riporta il focus al campo e conserva il valore. Dopo la chiusura restituisci il focus al comando iniziale. La verifica del testo evita errori di selezione. L’applicazione che esegue l’azione resta responsabile dei permessi e dell’esito.

## Modal

29 dicembre 2026 · Apri [Modal](src/components/Modal.tsx) per una decisione breve o un messaggio da leggere prima di proseguire. Per confrontare un dettaglio con la pagina usa Foglio. Tieni separate le conferme distruttive. Usa il dialogo nativo con titolo visibile, materiale Modal, sfondo oscurato e azioni Button. Il corpo usa Brace sul fondo indicato da `surface` e scorre fra il titolo e le azioni. Conserva lo spazio della barra della pagina durante il blocco dello sfondo. Con `inset` isola il dettaglio in Materiale Base. Sotto 48 rem il dialogo si appoggia in basso.

Il focus parte dal titolo. Con `initialFocus` puoi indicare un comando o un campo. Tab resta nel dialogo. Esc chiude prima l’elenco attivo di Combobox. All’uscita con Esc, clic esterno, Chiudi o azione conclusa ripristina subito focus e scorrimento. Le modifiche dipendono solo dalla conferma esplicita.

Su fondo scuro il riempimento del campo coincide con quello del dialogo. Usa il bordo del materiale per distinguerli a riposo. Adatta il pannello allo spazio sopra la tastiera senza contrastare lo zoom. Su schermi stretti o bassi posiziona il Toast in alto per lasciare libere le azioni.

## Foglio

29 dicembre 2026 · Lascia fermo il titolo e usa Brace nel corpo del foglio con il tema indicato da `surface`. Quando il foglio diventa modale, conserva lo spazio della barra della pagina. Su schermo ampio lascia scorrere la pagina.

29 dicembre 2026 · Per mantenere un riferimento visibile accanto alla pagina, usa Foglio con un titolo e un pulsante di apertura. Materiale Modal con Spacing 12 dal bordo, a destra per impostazione iniziale. La variante `edge` aderisce al bordo con angoli retti. Il clic esterno mantiene aperto il foglio. Chiudi con Action Button o Esc e torna al comando iniziale. Sotto 48 rem il dialogo diventa modale per evitare il focus dietro la superficie. Per i contenuti nel flusso preferisci Collapse. Escludi conferme distruttive.

## Scroller

29 dicembre 2026 · Usa [Scroller](src/components/Scroller.tsx) per elementi dello stesso livello. Indica il contenuto con `aria-label`. Scegli `direction="horizontal"` per una fila, `vertical` per una colonna o `free` per contenuti estesi su entrambi gli assi. Limita l’altezza con `maxHeight`. Usa Brace sulla regione scorrevole e passa il fondo con `surface`. Le sfumature segnalano solo i lati con altro contenuto e lasciano visibile la presa. Su un asse solo, `buttons` affianca due Action Button Outline alla lista. Ogni passo raggiunge l’inizio di un figlio diretto o il limite disponibile.

## Separatore

29 dicembre 2026 · Usa una linea solo quando lo spazio lascia dubbi sul raggruppamento. Separatore usa lo spessore Default e il colore del bordo dei Materiali. Di base è orizzontale e decorativo. In una riga flex usa `orientation="vertical"`. Per un cambio di argomento usa `decorative={false}`, che espone il ruolo e l’orientamento senza aggiungere una tappa al focus. La cornice di Base occupa già spazio. Applica il padding ai contenuti, senza un secondo rientro sulla linea.

## Griglia

29 dicembre 2026 · Usa Griglia quando le guide fanno parte della composizione. Le linee e le croci sono decorative. Cella lascia intravedere le guide o le copre con `solid` solo all’interno della propria area. Le coordinate seguono le linee CSS Grid. Per ogni asse usa un valore fisso o una terna per smartphone, tablet e desktop. Mantieni ordine di lettura e focus dei contenuti. La scheda usa il template di Button.

## Progress Bar

29 dicembre 2026 · [ProgressBar](src/components/ProgressBar.tsx) mostra quanto lavoro è stato svolto. Dai un nome all’operazione con `label`. Senza `max` leggi una percentuale, con un totale esplicito leggi le unità svolte sul totale. Limita il valore tra zero e il massimo. Per valori non finiti usa zero, per totali non validi torna alla scala percentuale. Per un’attesa senza un totale noto usa Shaker.

La traccia ha estremità Full e spessori Small, Medium e Large di Spacing 4, 8 e 12. Il riempimento predefinito segue il testo, Neutral 950 su chiaro e Neutral 50 su scuro. Per un richiamo secondario usa `tone="support"` con Brand Support, schiarito su scuro. Riserva `accent` a un’unica operazione che richieda particolare risalto. Scegli i toni di stato solo se il testo ne spiega il significato. Con `stops` indica in ordine i nomi di fasi di pari peso. Mantieni leggibili la fase corrente e il valore anche a movimento ridotto.

## Misura

29 dicembre 2026 · [Misura](src/components/Misura.tsx) rappresenta una percentuale su un cerchio di 20, 32, 64 o 128 px. Da 32 px `showValue` mostra il numero intero senza unità. Associa il nome visibile con `aria-labelledby`. Il valore accessibile conserva i decimali. Con `indeterminate` ometti il valore, mantieni il tono neutro del testo salvo un colore esplicito e affianca un messaggio di attesa.

Con `arc="primary"` lo spazio fra i tratti si ricava dalla parte residua. Con `arc="equal"` si divide fra le due parti. A 0 e 100 resta un solo anello chiuso. La scala di esempio usa Error sotto 33, Warning da 33 e Success da 66. Scegli `color` e `secondaryColor` in funzione del dato e della superficie. Spiega gli stati anche a parole. Vedi [demo e verifica](docs/STUDIO.md#misura).

29 dicembre 2026 · La variante `pie` di Misura affianca la percentuale al testo. Un settore interno si riempie in senso orario dalle ore dodici. Il bordo rimane intero e separato dal settore. Riduci i valori finiti all’intervallo 0–100 e mostra zero per quelli non finiti. L’anello mantiene il comportamento di attesa già previsto.

Spicchio eredita il colore del testo. Usa `color` per un tono esplicito, `size` per la misura quadrata (16 px di base) e `width` o `height` per il singolo asse. Mantieni la forma circolare anche in uno spazio rettangolare. Con un valore visibile accanto, escludi il simbolo dalla lettura assistita. Se è da solo, passa ad `aria-label` il nome della quantità e lascia che Misura aggiunga la percentuale.

## Brace

Il 28 dicembre 2026 il titolare ha scelto Brace per le barre di scorrimento. Il cursore arrotondato usa Brand Accent (Vermilion 500). La parte di traccia percorsa riprende lo stesso colore attenuato e quella ancora da percorrere resta neutra. L’intensità dipende dal fondo. Nella pagina e nelle regioni interne la barra verticale arriva al bordo destro, quella orizzontale al bordo inferiore. Presa, indicatore e traccia hanno lo stesso spessore, 3 px a riposo e 6 px al passaggio del puntatore. Nelle cornici arrotondate la barra occupa solo la parte rettilinea.

Il sito e lo Studio condividono `src/components/Brace.css`. Per una regione interna usa `<Brace label="…" surface="dark">…</Brace>` da `src/components/Brace.tsx` e assegna alla regione un’altezza massima adatta al contenuto. Usa un nome che descriva il contenuto. Il fondo predefinito è chiaro. La classe `brace` permette di mantenere il markup delle aree già accessibili, come le tabelle scorrevoli. [Movimento](docs/MOTION.md#brace) descrive il gesto e le alternative native.

## Nebbia

Il 28 dicembre 2026 il titolare ha scelto Nebbia per la selezione del testo nel sito e nello Studio. Il velo semitrasparente usa Brand Accent (Vermilion 500) ed è più intenso su fondo scuro. I bordi sono morbidi anche a riposo. I caratteri restano nitidi. La selezione, le maniglie touch e la copia appartengono al browser. Vedi [Movimento](docs/MOTION.md#nebbia).

Per la rifinitura del 28 dicembre usa Radius M e ammorbidisci i bordi del velo di 0,75 px. L’opacità stabile è del 20% su chiaro e del 28% su scuro. Mantieni una sola intensità anche tra righe ravvicinate e frammenti contigui. In Brace limita il colore all’area interna visibile, compresi gli angoli. Mantieni liberi bordo e barra di scorrimento.

## Comandi, riferimenti e percorsi

28 dicembre 2026 · La funzione decide il componente. Default, Hover, Active (pressione) e Focus visible valgono per tutti. L’icona non cambia il ruolo e non può contenere un altro controllo.

| Scelta | Esempio | Proprietà distintive | Stati esclusivi |
| --- | --- | --- | --- |
| Button, comando su `button` | Apri menu, cambia foto, conferma, torna indietro nella cronologia | `variant`, `size`, `fullWidth`, `rounded`, `prefixIcon`, `suffixIcon`, `icon`, `iconPosition`, `disabled`, `loading`, `showLabelWhileLoading`, `confirmed` | Disabled, Loading, Confirmed |
| Link, riferimento su `a` | Fonte esterna, citazione nel testo, email | `href`, `disabled`, `inline`, `underlined` | Visited secondo il browser |
| NavigationLink, percorso su `a` | Menu, indice, Esplora i cocktail, Successivo | `href`, `disabled`, `surface`, `size`, `fullWidth`, posizione di menu | Current solo nel gruppo che indica la posizione |

Nessun Button Link, ruolo sostitutivo, destinazione fittizia o comando su un’ancora. Non intercettare l’attivazione per navigare. Per le eccezioni native e le prove vedi [audit dei controlli](docs/CONTROLS-AUDIT.md).

## Link già visitati

Il 28 dicembre 2026 il titolare ha scelto `:visited` nativo. Per i colori aggiornati il 29 dicembre vedi [Link](#link). Mantieni icone, sottolineature, ingombro ed effetti. Il browser decide in base alla cronologia. Solo nei campioni interattivi dello Studio simula la visita con lo stato ufficiale di Link, in memoria fino all’uscita dalla scheda. Un indirizzo aperto dal menu può risultare visitato anche nel testo. Menu, ritorni, pagina corrente, marchi, salti di accessibilità, telefono ed email mantengono il proprio aspetto. Nessuna spunta o descrizione aggiunta dall’app.

## Scia

Il 28 dicembre 2026 il titolare ha scelto Scia per i link e ha eliminato il rialzo al passaggio da tutti i pulsanti e collegamenti. L’area attiva e il testo restano fermi. Le icone conservano i propri gesti.

Inserisci `<Scia>Testo</Scia>` dentro l’ancora, lasciando fuori le icone. Il tratto usa il colore corrente del testo e Border Default. Per i link già sottolineati usa `underlined` per conservare il segno a riposo sullo stesso tratto. Mantieni gli indicatori di navigazione e le sottolineature native nei paragrafi delle informative.

## Link

1 gennaio 2027 · #336. Dentro Cursor scegli il segno in base a ciò che succede al clic. Usa ↗ per un’altra pagina o scheda, anche sullo stesso sito, e la catena per un collegamento nella pagina corrente, anche quando sembra un pulsante. Le pagine dello Studio possono cambiare tramite il frammento dell’indirizzo. Mostra una busta per l’email, una cornetta per il telefono e la freccia verso il basso su una base per un download. Non cambiare le destinazioni, le etichette o il comportamento nativo.

Usa → per un pulsante che apre una finestra nella pagina o fa avanzare, ← per tornare indietro. Mantieni i gesti specifici di apertura e chiusura dei pannelli, riproduzione, pausa e regolazione. Per azioni immediate come il conteggio o un preferito basta l’anello. L’attesa e il blocco hanno precedenza sulla destinazione. Nelle dimostrazioni simula le azioni senza navigare, scaricare file, telefonare o aprire il programma di posta.

29 dicembre 2026 · La scheda Link adotta lo stesso template di Button. Mostra le varianti autonome senza icone, prefisso e suffisso, uso nel testo, apertura in una nuova scheda e stato disabilitato. Usa il componente ufficiale con testi di prova e codice copiabile. Riserva alle prove isolate gli stati fissi, le coppie di confronto e il configuratore. Vedi [standard delle schede](docs/STUDIO.md#standard-obbligatorio-per-le-schede-dei-componenti).

Il 28 dicembre 2026 il titolare ha separato Link da Button. Dal 29 dicembre 2026 usa Link solo per una destinazione esterna, un recapito o un riferimento dentro un testo. In una frase usa `inline`, anche per una pagina interna. Per navigare tra pagine del sito o dello Studio usa sempre NavigationLink, anche nel footer, nei Breadcrumbs e nei rimandi autonomi. La distinzione tra componenti vale anche nelle demo. Link e NavigationLink richiedono una destinazione valida. Quando disponibili rendono un’ancora con href. Lascia al browser Invio, menu contestuale, copia dell’indirizzo, apertura in un’altra scheda e cronologia. Il 29 dicembre 2026 il titolare ha chiesto di simulare le attivazioni in tutte le demo. Nello Studio usa testi e destinazioni fittizi e impedisci la navigazione a livello del contenitore dimostrativo. Mantieni i gesti e il feedback locali. La stessa regola vale per Scia in Fondamenti, nella pagina Movimento. La navigazione effettiva dello Studio e le primitive restano native. Non annidare controlli interattivi incompatibili, neppure nelle icone. Niente ruoli simulati o azioni al posto di una destinazione.

29 dicembre 2026 · Su richiesta del titolare entrambe le primitive accettano `disabled` booleano. Secondo [ARIA in HTML del W3C](https://www.w3.org/TR/html-aria/#el-a), in Disabled rendi `<a role="link" aria-disabled="true">` senza `href`, attributo HTML `disabled`, destinazione alternativa o attributi di apertura. Conserva il nome accessibile, ometti l’annuncio di nuova scheda. Il componente gestisce ruolo e stato. Escludi Tab, attivazione, prefetch al passaggio, Current e Visited. Ferma subito Scia, onda e movimento delle icone. Mantieni eventuali linee a riposo nello stesso inchiostro attenuato del testo. Le superfici seguono ControlSurface. Alla riattivazione ripristina la navigazione nativa. Verifica i confronti in Studio con `node scripts/check-disabled-links.mjs <percorso-playwright>`.

29 dicembre 2026 · Colori approvati per Link. Usa i ruoli semantici di Link sul fondo che ospita il testo. Icona e linea seguono `currentColor`. Le percentuali delle miscele sono in sRGB.

| Stato | Chiaro | Scuro |
| --- | --- | --- |
| Default | Text Primary | Text Inverse |
| Hover e Active | Action Primary | Brand Accent 80% e Text Inverse 20% |
| Focus | Colore a riposo e Impulso Soft | Colore a riposo e Impulso Soft |
| Visited | Brand Support 80% e Text Inverse 20% | Brand Support 60% e Text Inverse 40% |
| Disabled | Border Subtle (Neutral 400) | Text Secondary (Neutral 800) |

Dal 29 dicembre 2026 su chiaro mantieni almeno 3 a 1 tra il testo visitato e quello non visitato. La visita modifica il riposo, anche al focus. Hover e Active prevalgono sulla visita. Disabled prevale sempre. Conserva almeno 4,5 a 1 sul fondo per il testo disponibile. Per Link Disabled verifica invece i due neutri esatti e almeno 3 a 1 rispetto al colore Default sullo stesso fondo. Questa regola sostituisce la deroga terracotta. In colori forzati lascia al sistema le tinte di visita e disabilitazione.

Da disponibile il testo mantiene Scia al passaggio, il tratto più spesso alla pressione, Impulso Soft al focus visibile e il colore di visita dove previsto. Il raggio del link di testo resta M. Il focus visibile segue il contenuto, mentre l’area touch del link autonomo rimane ampia. Nel testo eredita la tipografia e sottolinea sempre il testo. Nei link autonomi la linea a riposo è facoltativa. Le icone iniziali o finali restano fuori dal tratto. Per una nuova scheda usa noopener e comunica l’apertura alle tecnologie assistive. Dal 30 dicembre 2026 (#297) riserva ↗ ai link che aprono una nuova scheda. Usa → per i percorsi interni di Fondamenti e Aurora, ↓ per il salto a Contattaci e una busta per l’indirizzo email. Nelle dimostrazioni su due fondi restano i raccordi esterni della superficie composta.

## Breadcrumbs · Essenziale

29 dicembre 2026 · Il percorso è una lista ordinata in una navigazione con nome. Ogni livello precedente usa NavigationLink con destinazione nativa. L’ultimo è testo statico con `aria-current="page"` e l’inchiostro Disabled del fondo, icona inclusa. Non ha destinazione né focus. Il separatore fisso ChevronRight è decorativo.

Taglie small, medium e large sulla scala Label e Icon dei comandi. Conserva il nome completo anche con la sola icona e quando la riga tronca il testo. Con `collapse` attivo, `maxItems` conta i livelli visibili (almeno due, tre per impostazione iniziale). Preserva radice e coda. Fra le due, il comando con i tre punti apre i livelli intermedi in ordine, sotto il percorso e sullo stesso fondo. Con la compressione disattivata mantieni ogni livello e consenti più righe.

Su richiesta del titolare, solo in Breadcrumbs usa esclusivamente neutri anche per link, icone, tre punti e Impulso Soft. Su chiaro usa Neutral 800 a riposo, la miscela uniforme fra 800 e 950 al passaggio e Neutral 950 in pressione e per il focus. Su scuro usa rispettivamente 300, la miscela fra 300 e 50 e 50. Current conserva Disabled. Escludi Scia e variazioni legate alle visite. Solo i tre punti hanno il gesto di Dots Menu. Icone dei link e separatori restano fermi. Vedi [Movimento](docs/MOTION.md#breadcrumbs-essenziale) e la [prova in Studio](docs/STUDIO.md).

## NavigationLink

1 gennaio 2027 · In Menu verticale, nell’indice di Fondamenti, nel suo elenco compatto e in Studio/Sito web fai partire il fondo tenue dalla voce corrente come in Select. Lascia leggibile la scelta confermata. Al cambio di direzione riparti dal punto visibile e all’uscita rientra sotto la selezione. Mantieni i link nativi, il contorno da tastiera e la pressione. Il tocco seleziona direttamente. Gli indici senza selezione persistente conservano la risposta locale.

1 gennaio 2027 · In Fondamenti usa il Menu verticale di NavigationLink per le nove destinazioni. Fino a 50 rem mostra una seconda barra sotto la testata. Il pulsante indica la pagina aperta e una freccia verso il basso. Al tocco espandi l’elenco come in Select. Ogni voce resta un NavigationLink con indirizzo nativo. Conserva una sola pagina corrente, anche quando si entra dalla ricerca o si torna indietro. Chiudi alla scelta, con Esc o all’uscita. Mantieni accessibili tutte le voci anche in una finestra bassa.

1 gennaio 2027 · Nella testata dello Studio e nell’esempio Menu orizzontale usa lo stesso `SectionNav`. Al passaggio mantieni il colore del testo e fai scorrere una linea Vermilion 200 sotto la voce indicata. Ha lo stesso spessore e allineamento della linea Brand Accent, che resta sulla pagina corrente. Al ritorno sulla voce corrente o all’uscita lascia visibile solo la linea attiva. Il tocco seleziona direttamente. Mantieni distinti pressione e focus da tastiera.

30 dicembre 2026 · Per le righe di indice (`index-entry`), compresi i risultati di Cerca, il titolare chiede di aumentare l’enfasi al passaggio. A riposo mescola in sRGB il 60% del testo pieno del tema con il 40% del neutro Disabled locale. Al passaggio, al focus visibile e in pressione usa Text Primary su chiaro o Text Inverse su scuro. Testo e icona cambiano insieme. Mantieni il contorno del focus e l’indicatore della pagina corrente. In Disabled resta solo il neutro attenuato di [Link](#disabled), senza risposta al gesto.

29 dicembre 2026 · La scheda usa il template di Button e Link. Mostra le tre superfici senza icone anche in Disabilitato. Riusa la barra dello Studio con il suo indicatore e le direzioni di catalogo con frecce e diciture cliccabili. Le direzioni di esempio usano nomi fittizi. Ogni menu dimostrativo aggiorna il proprio indicatore senza cambiare pagina. Le direzioni finali appartengono invece alla scheda aperta. Conserva una sola voce corrente in ciascun menu anche quando la ricerca apre una sezione.

28 dicembre 2026 · Il titolare distingue menu e ritorni dai collegamenti di contenuto. Usa NavigationLink per la struttura di navigazione, compresi gli indici, le schede e le loro frecce. Mostra la posizione corrente con aria-current e l’indicatore del menu, senza Scia, spunta o colore di visita. Componenti, Torna al sito e i collegamenti Precedente e Successivo in fondo alle schede usano la stessa superficie Ghost. La freccia precede il nome a sinistra per il ritorno e lo segue a destra per l’avanzamento. Nelle schede mantieni l’etichetta di direzione sopra il nome, nella stessa area cliccabile. Contattaci, Esplora i cocktail e Torna in alto conservano le superfici esistenti, l’onda e le icone. Marchi, salti di accessibilità e riferimenti nei paragrafi mantengono le proprie ancore native.

Scia è ammessa solo nei percorsi che già la usavano. Dal 29 dicembre 2026 includono le informative del footer, l’azione interna di Banner e le due anteprime Cursor. «Scorri» e «Scegli il tuo gusto» guidano fra sezioni con NavigationLink e conservano Scia, icone, area attiva e linea a riposo esistenti, senza Visited. Il template delle schede usa la voce Componenti della barra per il ritorno all’indice. In Button non duplicare il ritorno né il rimando a Dimensioni dei Fondamenti. CTA, ritorni e direzioni non acquisiscono Current per coincidenza di indirizzo.

La [scheda tecnica di NavigationLink](docs/NAVIGATION-LINK.md) descrive taglie, larghezza, icone e nomi accessibili. Il percorso determina l’unica voce con `aria-current="page"` in ciascun menu. Hover, pressione e focus mantengono leggibile la posizione. «Torna a Fondamenti» indica una destinazione. «Torna indietro» nella cronologia richiede Button.

## BackToTop

28 dicembre 2026 · Usa `BackToTop` per «Torna in alto». Passa `href="#inizio"` per un percorso nativo con NavigationLink, oppure `onReturn` per un comando che conserva l’indirizzo. Dal 29 dicembre 2026 il comando usa `ActionButton` con `action="back-to-top"`. Il preset conserva per default Large e la superficie adatta al fondo. Il contenitore gestisce scorrimento, focus e interruzioni. Comunica con `atBottom` quando mostrare il controllo e con `background` il fondo chiaro o scuro. Mantieni fissa l’area attiva durante la trasformazione della linea in cerchio.

Vedi [Movimento](docs/MOTION.md#scorrimento-della-home-e-dello-studio) e la sezione Studio `#componenti/action-button/back-to-top`. Il vecchio indirizzo apre la stessa sezione. Dopo le due build esegui `node scripts/check-back-to-top.mjs <percorso-playwright>` e `node scripts/check-page-scroll.mjs <percorso-playwright>`.

## Button

29 dicembre 2026 · Su conferma del titolare, Button, ActionButton e SplitButton usano `secondary` quando ometti la variante. Scegli `variant="primary"` esplicitamente per l’azione principale della pagina o del dialogo aperto. Per più azioni secondarie usa anche Outline e Ghost. Mantieni le palette delle varianti, i preset su fondo dedicato e gli esempi di confronto esplicito.

29 dicembre 2026 · Nello Studio mostra le tre taglie in Dimensioni e un solo pulsante medio per ciascuno dei quattro tipi in Varianti. In entrambi i gruppi ometti le didascalie e distingui le azioni con nomi accessibili. In Varianti usa solo il testo, senza freccia anche nel codice copiabile. Mantieni la spunta temporanea dopo la conferma. In Disabilitato mostra i quattro tipi in misura media, senza icone o didascalie e con nomi accessibili. In Caricamento usa solo Primary nelle tre taglie, con testo e con sola icona. Mostra prefisso e suffisso separatamente in ogni taglia. La pagina termina con Buone pratiche senza ripetere la matrice degli stati o il confronto tra controlli.

29 dicembre 2026 · API ufficiale approvata. `rounded` applica Radius Full al testo e alla sola icona. `prefixIcon` e `suffixIcon` accettano icone decorative prima e dopo l’etichetta, anche insieme. In alternativa restano `icon` e `iconPosition` (`start`, `end`, `only`). Con `only` richiedi `aria-label`. Non combinare le due API. `loading` conserva lo shaker centrato. Con `showLabelWhileLoading` sul pulsante con testo riserva lo spazio anche a riposo e mostra lo shaker prima del testo durante il caricamento. `confirmed` resta controllato dal chiamante. Nessuna di queste estensioni appartiene a Link o NavigationLink.

Il 26 dicembre 2026 il titolare ha autorizzato Button per il collaudo nello Studio. Il 28 dicembre 2026 il titolare ne ha richiesto l’adozione nella landing. Usare Button per menu, galleria e gusti. Conservare le ancore per navigare, il comando delle preferenze e i pulsanti del consenso. La sorgente condivisa è `src/components/Button.tsx` e richiede il CSS del Design System.

- Solo azioni su `<button>`. Per le destinazioni usa Link o NavigationLink. Nessun controllo interattivo dentro il pulsante.
- Small, Medium e Large usano rispettivamente compact, default e touch (32, 40 e 48 px alla base di 16 px), Label e icona S, M e L. Minimo touch 48 px. Il raggio segue la tabella Geometria. La sola icona richiede un nome accessibile e occupa un quadrato in larghezza automatica.
- Su superfici chiare Primary usa Action Primary, Secondary un fondo neutro chiaro, Outline un bordo neutro e Ghost un fondo trasparente. Danger è esclusa.
- Su Primary e Secondary il riempimento arriva fino al perimetro anche al passaggio e alla pressione. Nessun filo di colore diverso. Conserva Impulso Soft per il focus visibile e il bordo della variante Outline.
- Al collaudo del 26 dicembre il titolare ha riservato la linea animata a Link. I pulsanti cambiano colore senza linea. Il prefisso esplicito riflette il movimento del suffisso. Usa la conferma solo dove l’azione ha un esito. Con movimento ridotto restano i cambi di colore e la conferma statica. Vedi [Movimento](docs/MOTION.md).
- Il 27 dicembre 2026 il titolare ha chiesto un’onda organica sfumata dal centro ai bordi. In pressione riemerge il colore della variante prima del passaggio, compresa la trasparenza. Durante la tenuta l’onda si muove sul posto al 60% della larghezza e al rilascio completa l’espansione. Normale e disabilitato restano invariati.
- Nella stessa sessione il titolare ha chiesto un movimento meno regolare, con il liquido che si ripiega su se stesso. In Active il contenuto resta centrato nelle quattro varianti. Il confronto statico della pressione resta nelle prove.
- Focus visibile da tastiera. Disabled è nativo. Loading mantiene nome, ingombro e focus e blocca nuove attivazioni. Il tipo predefinito è button. Usa `confirmed` solo dopo un esito positivo noto all’interfaccia. Il clic da solo non dimostra l’esito di un’operazione.
- Il 28 dicembre 2026 il titolare ha confermato il blocco del singolo comando mentre mostra la spunta. Conserva nome e focus. Riattiva il comando quando termina la conferma, che nello Studio dura 900 ms. I comandi senza conferma restano ripetibili.
- In Loading il titolare ha scelto uno shaker da cocktail. Occupa lo stesso spazio dell’icona della taglia corrente e usa il colore del testo. Resta decorativo e il pulsante conserva il proprio nome.

## Split Button

29 dicembre 2026 · Usa [SplitButton](src/components/SplitButton.tsx) per un comando frequente con una o più alternative correlate, fino a quattro. I due Button sono fratelli. Il primo esegue il comando, il secondo apre Sospesa su tutto il gruppo. La prima voce ripete automaticamente etichetta e azione. Le alternative non cambiano il comando principale. Per azioni indipendenti usa Dots Menu.

Mantieni Primary e Secondary nelle tre taglie di Button, il minimo touch e i raggi esterni. Il divisore interno resta fermo. Con `iconOnly` usa `label` come nome accessibile e `menuButtonLabel` per descrivere separatamente le opzioni. Con `disabled` disabilita entrambi. Il menu condivide i pulsanti Ghost, i tasti e il ritorno del focus con Dots Menu.

## Topbar

30 dicembre 2026 · [Topbar](src/components/Topbar.tsx) raccoglie identità a sinistra, navigazione centrata nella barra e azioni a destra. Il marchio originale e il menu Studio formano un gruppo. Usa Label M per il menu e le sezioni, Icon S per tema e ricerca. A larghezza ridotta porta le sezioni sotto i comandi e mantieni visibile la sezione corrente. Conserva le aree touch anche quando il simbolo è piccolo.

## Action Button

29 dicembre 2026 · Nella scheda di Action Button presenta Cerca, Calendario, Orologio e Comando personalizzato in quattro esempi autonomi con codice. Cerca filtra i cocktail di esempio. Calendario e Orologio riusano i pannelli di Date Picker e Time Picker. La scelta aggiorna il valore annunciato, Esc conserva quello precedente. Duplica annuncia il nome della copia e lascia intatti gli appunti. Come in Button, evita risultati di prova accanto al comando. Mantieni visibile il valore tra i due comandi di quantità.

30 dicembre 2026 · Nella testata dello Studio usa un Action Button Ghost con `action="dialog"` per aprire la ricerca. A ogni larghezza mostra solo la lente, senza fondo a riposo. Mantieni «Cerca» come nome accessibile e suggerimento. Dichiara Ctrl K e ⌘ K con `aria-keyshortcuts` e mantieni attive entrambe le scorciatoie.

29 dicembre 2026 · Usa `action="dialog"` per aprire un pannello con un’icona. In Date Picker e Time Picker il campo conserva il focus alla pressione, nei controlli di sola selezione l’icona resta parte dell’unico comando con testo. In Split Button il chevron usa il menu condiviso. Con `iconOnly` l’azione principale passa a `action="command"` l’icona e la funzione da eseguire. Una simulazione di copia non scrive negli appunti.

29 dicembre 2026 · Per aumentare o diminuire una quantità usa `action="increment"` e `action="decrement"`. Indica la quantità nel nome accessibile e collega il valore con `aria-controls`. Il pulsante passa +1 o −1 a `onStep`. La quantità, il passo effettivo e i limiti restano nel controllo che gestisce il valore. Blocca solo la direzione non disponibile. La ripetizione su pressione prolungata è facoltativa.

29 dicembre 2026 · Il titolare richiede un solo occhio animato per mostrare e nascondere la password. Usa `action="password"`, collega il campo con `aria-controls` e passa `visible` e `onVisibilityChange`. Il componente assegna il nome dell’azione disponibile, «Mostra password» oppure «Nascondi password». Riceve solo lo stato di visibilità, mai il contenuto. In Input lo stesso pulsante è incorporato nel campo.

29 dicembre 2026 · Il titolare richiede anche il chevron autonomo di Collapse. Con `action="chevron"` usa `direction="right"` per passare da destra a basso e `direction="down"` per passare da basso ad alto. Entrambi i gesti sono disponibili in ogni taglia e variante. Collega `aria-controls`, `expanded` e `onExpandedChange` al contenuto. Collapse conserva la propria intestazione e un solo bersaglio.

Nello Studio riusa ActionButton per lo stesso comando. La modalità `embedded` conserva la geometria dei controlli composti. Il chevron di Combobox e MultiSelect lascia il focus al campo, i passi del calendario conservano le frecce a punta e i tre punti di Breadcrumbs animano solo il simbolo e restano neutri con i percorsi nativi nell’elenco. In Cursor usa la freccia sinistra di ActionButton per la scena precedente. I comandi con testo e le icone decorative restano nel loro componente.

29 dicembre 2026 · [ActionButton](src/components/ActionButton.tsx) è un Button quadrato con sola icona. Conserva Small, Medium, Large, Primary, Secondary, Outline, Ghost, `rounded`, minimo touch, focus, Onda, Disabled e Loading. Richiede un nome accessibile anche quando il simbolo è familiare. Per un comando ambiguo preferisci Button con testo.

Usa `action="copy"` con testo esplicito, senza leggere gli appunti. Conferma per 900 ms solo dopo la scrittura e segnala il rifiuto. Per Collapse usa il suo chevron originale. Per `menu` collega lo stato del pannello con `expanded`, `onExpandedChange` e `aria-controls`. Per `left` e `right` indica la zona da scorrere o gestisci il passo nel componente che la controlla. Le direzioni che cambiano pagina restano NavigationLink.

29 dicembre 2026 · La X di ActionButton usa `action="close"` con `onClose` per chiudere un avviso e `action="remove"` con `onRemove` per rimuovere un elemento o svuotare un campo. Assegna un nome che includa l’oggetto. Nei campi conserva geometria e ritorno del focus. In File Upload, finché è disponibile `onCancel`, il comando annulla il trasferimento e non rimuove il file.

Il punto centrale di Dots Menu si solleva al passaggio del mouse. All’apertura i due esterni formano la X. Lo stesso gesto vale per i tre punti neutri di Breadcrumbs, conservando i link e il loro ordine.

Per Dots Menu usa `action="dots"` e un elenco di comandi. Il pannello Sospesa riusa il posizionamento e il movimento di Select. Le voci eseguono azioni locali e restano pulsanti. Con Esc o dopo la scelta il focus torna al comando.

## Collapse

29 dicembre 2026 · [Collapse](src/components/Collapse.tsx) apre dettagli nel flusso della pagina. Usa un solo `CollapseItem` oppure più sezioni con valori univoci e stabili. Lascia fuori dal pannello le informazioni indispensabili.

- `mode="default"` accetta una stringa oppure `null` per chiudere tutto. `mode="multiple"` accetta un elenco di stringhe, anche vuoto. Senza valore iniziale tutte le sezioni sono chiuse. Usa `defaultValue` per inizializzare lo stato locale, oppure `value` e `onValueChange` per controllarlo dall’esterno.
- Aggiornamento del titolare del 29 dicembre 2026, #141. `size="medium"` usa Heading L e Spacing 24 sopra e sotto il titolo (80 px su una riga). Fino a 40rem usa Heading M e Spacing 20 (68 px). Titolo e chevron allineati ai bordi. Solo i gruppi Medium hanno linee sottili sopra, tra le sezioni e sotto. Un pannello singolo non richiede divisori.
- `small` conserva Label M, Compact e Spacing 8, con minimo Touch su puntatore grossolano. I componenti figli conservano la propria geometria. In entrambe le taglie il passaggio anticipa il gesto sul chevron senza riempire il fondo. La pressione cambia il colore del segno.
- Disabled · Il titolare ha esteso a Collapse l’eccezione di Link il 29 dicembre 2026. Usa `--link-disabled` per titolo, icona iniziale e chevron. Verifica Border Subtle su chiaro e Text Secondary su scuro, con almeno 3 a 1 rispetto alla riga disponibile sullo stesso fondo. Il contrasto sul fondo è inferiore a 4,5 a 1 per questi soli stati disabilitati. In colori forzati usa GrayText.
- Studio · Per decisione del titolare del 29 dicembre 2026 (#147) in Disabilitato mostra solo sezioni bloccate. Per il confronto del contrasto usa i titoli disponibili della stessa taglia in Dimensioni.
- `title` è testo e `icon` un’icona Lucide decorativa. Tutta la riga è un pulsante nativo con Impulso Soft, `aria-expanded` e `aria-controls`. Invio e Spazio alternano lo stato. `disabled` sul gruppo o sulla sezione disabilita i rispettivi titoli. Non inserire azioni nel pulsante.
- Inserisci il contenuto in `children`. Ogni Collapse annidato gestisce il proprio stato. Il pannello chiuso rimane montato e inerte. La chiusura conserva i valori dei campi, che continuano a far parte dell’eventuale modulo. Se il focus è nel pannello alla chiusura, torna al titolo disponibile.

Vedi [movimento](docs/MOTION.md#collapse) e [prove nello Studio](docs/STUDIO.md#collapse).

## Mostra altro

29 dicembre 2026 · [ShowMore](src/components/ShowMore.tsx) svela la continuazione di un contenuto già presente. Lascia la prima parte fuori dal componente e inserisci la continuazione in `children`. Usa `defaultExpanded` per partire aperto e `moreLabel` per precisare quanti elementi restano. Per sezioni distinte usa Collapse.

Il titolare ha chiesto un comando minimale. Centra Label S e Chevron S tra due Separatori decorativi. Con `borderless` ometti le linee. Niente cornice o fondo. Conserva pulsante nativo, altezza Compact o Touch, Impulso Soft, `aria-expanded` e `aria-controls`. Invio e Spazio alternano lo stato. All’apertura porta il focus all’inizio della continuazione, alla chiusura sul comando. Il pannello chiuso resta montato e inerte.

## Fieldset

29 dicembre 2026 · #220. Il titolare estende [Link Disabled](#link) ai testi di Fieldset. Usa `--disabled-label`, collegato a `--link-disabled` sul fondo locale, per legenda, descrizione, nota, etichette e suggerimenti disabilitati. Verifica Border Subtle (#BDBDBE) su chiaro, Text Secondary (#454548) su scuro e GrayText in colori forzati. Per questi testi bloccati vale la tinta esatta in luogo del minimo di 4,5 a 1 sul fondo. Mantieni almeno 3 a 1 fra legenda disponibile e disabilitata. Conserva segni, riempimenti, messaggi di stato e tinte di Primary e Secondary. Un’opzione disabilitata da sola non attenua il gruppo.

29 dicembre 2026 · [Fieldset](src/components/Fieldset.tsx) raccoglie controlli correlati su Materiale Medium. Usa una legenda visibile o un nome accessibile se il contesto identifica già il gruppo. Descrizione, messaggio e nota sono associati al gruppo. Errore e avviso combinano testo, icona e colore di stato. Mostra il piè di pagina solo con una nota o azioni. Permetti al testo e ai comandi di andare a capo.

Usa disabled nativo per escludere dal modulo i controlli del gruppo. Mantieni i valori senza veli. Button, Link e NavigationLink ereditano il blocco anche nelle note e nei gruppi annidati. I link perdono la destinazione fino alla riattivazione. Per una singola opzione indisponibile lascia attivo il resto del gruppo.

## Label

29 dicembre 2026 · [Label](src/components/Label.tsx) usa lo stile Label M di Loruni e il colore del contesto. Conserva la grafia del testo, comprese sigle e unità di misura. [Geist](https://vercel.com/geist/label) è il riferimento funzionale.

Collega `htmlFor` all’`id` univoco di un controllo nativo. Senza destinazione mostra solo il testo. Nei campi con etichetta sopra il controllo, `Field` usa Label e gestisce asterisco, disponibilità e descrizioni. Mantieni le etichette integrate dei controlli di scelta. Evita un secondo nome o una seconda tappa di Tab.

Su puntatore grossolano evita che tocchi ravvicinati selezionino il testo dell’etichetta associata e impediscano il focus. Conserva la selezione nativa nel campo, sul testo isolato e con puntatore preciso.

29 dicembre 2026 · Per la sola scheda Label il titolare ha richiesto un unico campo in «Campo disabilitato». Usa Input con `disabled` nativo, `--disabled-label`, riempimento e valore di Field. Verifica le regole [Disabled](#disabled) rispetto al campo attivo precedente. Il confronto resta nella prova.

## Field e Input

30 dicembre 2026 · #289. Usa una sola icona decorativa per lato. Se c’è un testo fisso, un selettore o un comando, ometti la decorazione sullo stesso lato. In «Autore» usa la sagoma, in «Profilo» il solo prefisso @. Se servono due azioni affiancate, come Cancella e Mostra password, separale con un divisore corto. Mantieni fermi i pulsanti e le aree di attivazione. Nascondi il divisore insieme al comando che scompare. La regola vale anche per i comandi integrati nei campi numerici, di scelta, di data e ora.

30 dicembre 2026 · #289. In tutti i componenti che contengono un input, usa `--field-fixed` per il testo interno che la persona non può modificare o attivare. Vale anche senza divisore, per prefissi, suffissi, unità di misura, scorciatoie come Ctrl K ed Esc e conteggi come quello di MultiSelect. Nei campi disponibili mantieni questi testi più tenui del valore e più leggibili del vero Disabled.

- Su chiaro usa Neutral 500 (#959597). Il titolare ha approvato un contrasto minimo di 2,55 a 1 sul fondo del campo per questi soli testi fissi. Mantieni le soglie esistenti per valori, segnaposto, icone e comandi.
- Su scuro usa Neutral 500 al 95% con Text Inverse al 5% (#9A9A9C), con contrasto minimo di 4,5 a 1.
- In colori forzati usa GrayText. Un campo disabilitato conserva la propria [palette Disabled](#disabled), comprese le parti fisse.

Il cursore sul testo fisso indica Disabled. Clic e tocco non attivano il campo né aprono il menu. Mantieni i prefissi e i suffissi nella descrizione accessibile e comunica il conteggio tramite lo stato del controllo. Le icone seguono sempre il proprio controllo. Conserva gli stili e i gesti del valore, anche formattato o in sola lettura, dei suggerimenti accettabili, dei selettori e dei comandi. La sola lettura permette selezione e copia.

30 dicembre 2026 · #289. Distingui sempre l’esempio dal dato, anche senza colore. Applica la stessa regola a input, aree di testo, selettori, date, orari e ricerche, compresa Cerca nello Studio.

- A campo vuoto mostra il segnaposto in Arimo corsivo, con la stessa dimensione del valore. Usa `--field-placeholder` con almeno 4,5 a 1 sul fondo. Su chiaro usa Neutral 600 al 95% con Text Primary al 5% (#69696B), su scuro Neutral 400 (#BDBDBE). In colori forzati conserva il corsivo e i colori di sistema.
- Al primo carattere o alla scelta mostra il valore in tondo. Quando il campo torna vuoto ripristina il segnaposto. Mantieni in tondo anche i testi fissi, i messaggi di caricamento e i completamenti accettabili. Il segnaposto non sostituisce l’etichetta e non viene inviato.
- Nel campo disabilitato prevale la tinta Disabled del controllo, anche sul segnaposto che resta in tondo.

Per un dominio usa sempre il campo diviso. Mostra `https://` come testo fisso. Il nome resta modificabile. L’estensione parte da `.es` e si può scegliere o digitare, anche fuori elenco. Usa la stessa composizione nell’esempio disabilitato. Riserva l’URL completo alla prova tecnica del tipo nativo. Per il telefono e l’estensione misura lo spazio sul contenuto previsto e sulla freccia. Mantieni leggibili `+355` e `.co.uk` senza allargare i selettori con la riga. Mostra le scelte lunghe per intero nel menu.

Nel campo web verifica il formato ASCII in locale. Il dominio, senza protocollo né punto finale, ammette 253 caratteri compresi i punti. Ogni parte ammette da 1 a 63 caratteri alfanumerici o trattini interni. Per l’ultima usa da 2 a 63 lettere. Accetta anche estensioni composte. Se il cambio di estensione supera il limite complessivo, conserva il nome e segnala l’errore. Nessuna verifica della registrazione. Vedi [RFC 1035, § 3.1](https://www.rfc-editor.org/rfc/rfc1035.html#section-3.1), [RFC 9911, domain-name](https://www.rfc-editor.org/rfc/rfc9911.html) e [ICANN, etichette ASCII](https://archive.icann.org/en/meetings/losangeles2014/en/schedule/tue-ccnso-members/presentation-idn-14oct14-en.pdf#page=7).

29 dicembre 2026 · Il titolare ha scelto Input al posto di Text Input e la guida di Button. [Input](src/components/Input.tsx) mantiene Superficie. Per le funzioni il riferimento è [Geist Input](https://vercel.com/geist/input). Gli import precedenti restano compatibili.

- Usa `prefix` e `suffix` per frammenti di testo brevi e fissi, come il protocollo o un’unità di misura. Per disporli senza divisori passa `dividers={false}`. Per le estremità a capsula usa `rounded`. Il campo riserva spazio ai due lati e collega i frammenti alla descrizione accessibile. Il valore nativo, la selezione, i vincoli e Cancella riguardano solo la parte modificabile. Per simboli decorativi usa `startIcon` e `endIcon`.
- Limita i divisori al centro della riga, con almeno Spacing 8 libero in alto e in basso. Arrotonda solo gli angoli esterni. Al puntatore disegna il bordo neutro intorno al campo diviso e mantieni dritto il taglio interno del selettore anche da tastiera. Per una parte selezionabile usa `segment` con Combobox a inizio o fine campo. Assegna un nome a ogni parte e lascia lo spazio restante al testo. Cerca il prefisso per Paese o codice. Nel sito https:// è fisso, il nome è libero e l’estensione si può scegliere o scrivere. Invio o uscita confermano un’estensione valida, Esc ripristina la scelta. Cambiare segmento conserva il valore centrale. Disabilitare il campo blocca anche i segmenti.
- Nella ricerca modificabile con testo, Esc svuota il valore e mantiene il focus. A campo vuoto lascia Esc al contenitore. Rispetta composizione, sola lettura, disabilitazione e gestori che hanno già annullato il comando. Ctrl K e ⌘ K restano alla ricerca dello Studio.

Il 28 dicembre 2026 il titolare ha scelto **Superficie**. `Field` associa l’etichetta visibile al controllo, collega istruzioni e messaggi anche in presenza di descrizioni esterne e propaga obbligatorietà e disponibilità. Il controllo conserva il proprio elemento nativo. Per i campi con esito variabile passa `validation={{ state: 'neutral' }}` fin dal primo render per riservare una riga. Lascia crescere i messaggi lunghi senza troncarli.

- `Input` supporta text, email, password, tel, url e search. Arimo Body M, raggio per altezza, Spacing 12 ai lati. Small, Medium e Large usano Control Height compact, default e touch. Large è il valore iniziale per i moduli pubblici. Su chiaro usa Surface Subtle, su scuro un neutro appena più chiaro di Brand Dominant. Il bordo è trasparente a riposo e neutro al passaggio.
- Il contenuto e il completamento automatico non certificano la validità. Mostra Error o Success solo con un messaggio e un esito esplicito. Mantieni l’esito leggibile anche al passaggio e al focus. La sola lettura permette selezione e copia. Disabled esclude le azioni. Clear è facoltativo e disponibile solo con testo modificabile. Mostra e nascondi agiscono sullo stesso input password. Conserva testo e selezione. Cancella o Disabled riportano il campo alla modalità nascosta.
- Da tastiera usa Impulso Soft sull’intera superficie nativa, Cursor Text nelle aree Cursor e la tinta condivisa di Nebbia nei browser compatibili. Il browser gestisce selezione, compilazione e colori forzati. Nessun movimento aggiuntivo. Le prove dello Studio restano locali alla pagina, senza invio, persistenza o modulo sulla landing.

Il 28 dicembre 2026 il titolare ha segnalato un falso focus alla pressione sui campi disabilitati. Mantieni bordo e stato di riposo anche tenendo premuto. Nelle aree Cursor il gesto Disabled resta sulla superficie, sull’etichetta associata e sui comandi disabilitati. Evita il gesto Press anche su aria-disabled. Mantieni focus e gesto nativi per i controlli disponibili e i fallback previsti.

## Number Input

30 dicembre 2026 · #290. Mantieni i testi brevi di `prefix` e `suffix` visibili e associati al campo anche durante la modifica e dopo Cancella. Riusa la superficie di Input con `rounded` e i divisori facoltativi degli affissi. Separa i comandi adiacenti come negli altri campi. Valuta e percentuale seguono il formato locale alla conferma. Tieni distinti il campo [disabilitato](#disabled), la sola lettura e i singoli comandi al limite. Per un identificatore con zeri iniziali usa Input.

30 dicembre 2026 · Il titolare ha scelto Superficie con comandi discreti a destra e Contatore con comandi ai lati del numero centrato. Entrambi usano Field, Input Superficie e gli Action Button incorporati. In Contatore i due pulsanti quadrati seguono la taglia del campo. Allinea i bordi superiori e inferiori a 32 px in Small, 40 px in Medium e 48 px in Large. Su touch porta tutta la riga a 48 px. Conserva l’area di presa durante il movimento. Ogni pulsante ha il proprio focus e stato. Blocca solo il passo che oltrepasserebbe un limite.

30 dicembre 2026 · #294. Durante la scrittura lascia svuotare il campo anche per sostituire un numero. Mostra subito il segnaposto in corsivo. Se il campo è facoltativo, Invio o uscita confermano il vuoto. Se è obbligatorio e viene svuotato, alla conferma mostra l’errore tramite Field e ripristina l’ultimo numero confermato ancora valido, anche zero. Se manca un valore da recuperare, resta il segnaposto con l’errore. Una nuova modifica, Esc o la conferma del valore ripristinato risolvono l’avviso. Nessun aggiornamento dei calcoli alla cancellazione di un valore obbligatorio.

Lo stesso editor conserva anche il segno e la virgola provvisori. Invio o uscita confermano una bozza valida. Escape torna all’ultima conferma. Mantieni modificabili i numeri incompleti o fuori intervallo senza correggerli. Il passo vale per i comandi e le frecce verticali. Il modulo riceve solo il valore confermato senza simboli e con punto decimale. Il vuoto è distinto da zero. Gli importi usano unità intere alla precisione della valuta, le percentuali seguono i punti dello Slider. Vedi [la prova in Studio](docs/STUDIO.md#number-input).

## Textarea

Il 28 dicembre 2026 il titolare ha approvato **Elastica**. Usa un `textarea` nativo dentro `Field`, con i colori e gli stati di Superficie, Arimo Body M (16/24 px), Radius L costante, 12 px ai lati e 10 px sopra e sotto. Nessuna azione, icona aggiuntiva o animazione di altezza.

- Parti da 3 righe e cresci fino a 8, configurabili con `minRows` e `maxRows`. Conta anche le righe a capo per larghezza. Oltre il limite scorri dentro il campo. Alla cancellazione torna verso il minimo. Conserva valore, selezione e focus anche al cambio di larghezza. Escludi il ridimensionamento manuale.
- `showCount` mostra sotto il campo a destra la lunghezza nativa e, se presente, `maxLength`. `minLength` e `maxLength` sono facoltativi. Il conteggio non assegna un esito. Riusa la validazione di Field anche con focus, sola lettura e testo precompilato.
- Mantieni Impulso Soft, Cursor Text, selezione nativa con tinta Nebbia e classe Brace sulla zona scorrevole dove supportata. Lascia al browser compilazione automatica, gesti e colori forzati.

## Destructive Confirmation Input

29 dicembre 2026 · [DestructiveConfirmationInput](src/components/DestructiveConfirmationInput.tsx) è il campo di conferma usato anche da Destructive Action Modal. Usalo da solo quando serve mostrare un riepilogo o un elenco insieme alla richiesta. Mantieni Input Superficie, Field e Impulso Soft. L’etichetta associata al controllo contiene la frase esatta ed eventualmente il nome del tipo di elemento. Conserva grafia, punteggiatura e spazi. Escludi traduzione, suggerimenti di completamento, maiuscole e correzioni automatiche.

La pagina controlla valore, errore ed esecuzione. Scegli un nome univoco non vuoto su una riga e confrontalo con `===` sia per abilitare il comando sia prima di eseguirlo. Usa `reserveError` per riservare lo spazio del messaggio previsto. In sola lettura conserva selezione e copia. Con Disabled escludi il campo dal focus e dall’invio. Il riferimento punta all’input nativo. La corrispondenza del nome non verifica i permessi.

## Select

28 dicembre 2026 · Il titolare ha scelto **Sospesa**. Usa Select per scelte singole e circoscritte, come ruolo e aliquota IVA. Il controllo non è editabile. Una lettera sposta il focus per iniziale senza filtrare l’elenco. Usa Field e Superficie con le quattro altezze geometriche. Condividi con Studio/Sito web la superficie flottante, l’ombra High, il passaggio, il fondo della scelta, i raggi concentrici e il movimento reversibile. Riserva i link alla navigazione. Nessun campo di ricerca, testo libero o selezione multipla.

30 dicembre 2026 · #305 precisa #299. In Select, Combobox, Studio/Sito web e nei livelli a scelta singola di NestedSelect e Filtri la scelta confermata ha il fondo a contrasto invertito del menu verticale di NavigationLink. Usa il colore del testo del menu per il fondo e il colore della superficie per testo e icone. Niente spunta o arancione. Mantieni `aria-selected` sulle opzioni e `aria-current` sulla destinazione corrente. Per più scelte segui [MultiSelect](#multiselect) dal 31 dicembre 2026 (#319). Conserva le regole proprie dei picker.

Il fondo della scelta resta al passaggio, all’uscita del puntatore, con le frecce e alla riapertura. Solo la conferma cambia il valore. Il fondo tenue segue il mouse o le frecce dietro le altre voci. Il contorno segue subito il focus da tastiera anche sulla scelta confermata. Apertura, errore e valore possono coesistere. Nessuna variazione di ingombro durante il gesto. Il menu si adatta allo spazio e scorre al proprio interno. La demo rimane locale allo Studio.

| Proprietà | Uso |
| --- | --- |
| `label`, `id`, `description`, `aria-describedby` | Etichetta visibile obbligatoria. Field genera l’identificativo se manca e associa istruzioni interne, esterne ed esito. |
| `options` | Elenco di voci con `value` stringa univoca non vuota, `label`, `icon` decorativa e `disabled` facoltativi. Per un gruppo usa `{ label, options }`. Un solo livello. |
| `value`, `defaultValue`, `onValueChange` | Usa il valore controllato oppure quello iniziale. Il cambio comunica soltanto una scelta confermata o la stringa vuota. Il valore deve corrispondere a una voce disponibile. |
| `placeholder`, `icon`, `clearable` | Suggerimento a campo vuoto, icona iniziale decorativa e comando di cancellazione facoltativo. Il comando restituisce il focus al campo. |
| `size`, `fullWidth`, `surface` | `compact`, `default`, `touch` (predefinita) o `large`. Di base occupa la larghezza disponibile. Fondo `light` o `dark`. |
| `name`, `form`, `autoComplete`, `required`, `disabled` | Un select nativo nascosto partecipa al modulo e alla validazione. Il reset ripristina defaultValue. In modalità controllata il chiamante gestisce il reset. Disabled esclude il campo dal modulo. |
| `invalid`, `errorMessage` | Esito esplicito o obbligatorietà non soddisfatta alla verifica. Il messaggio spiega come correggere il valore. Passa invalid anche quando è falso per riservare la riga. |
| `loading`, `emptyMessage` | Annuncia il caricamento ed esclude le scelte finché dura. Con elenco vuoto mostra il messaggio senza voci fittizie. |
| `ref`, `autoFocus`, `onFocus`, `onBlur` | Riguardano il controllo visibile. Il focus resta sul pulsante con ruolo combobox di sola selezione. La listbox usa aria-activedescendant sul controllo e aria-selected sulle opzioni. |

Default mostra la superficie neutra. Hover e Active cambiano il bordo, Focus conserva Impulso Soft, Open ruota il chevron. Filled e Invalid restano leggibili anche a menu aperto. Disabled e Loading esplicito bloccano apertura, scelta e cancellazione. Empty mantiene consultabile il messaggio. Nella lista la scelta conserva il fondo invertito durante l’esplorazione. Il focus da tastiera contorna la voce esplorata. Le voci Disabled non ricevono il focus.

Invio e Spazio aprono o confermano. Frecce, Home, Fine e iniziale spostano il riferimento attivo senza cambiare valore. Tab prosegue, Esc e il clic esterno chiudono. La scelta confermata chiude il menu. Per le prove vedi [Studio](docs/STUDIO.md#select).

### Scelta a due livelli

31 dicembre 2026 · #308. Il comando predefinito di `NestedSelect` termina con il chevron verso il basso, che ruota in apertura. Conserva l’icona iniziale quando è indicata esplicitamente, come per «Aggiungi filtro». Al cambio di livello mantieni lo scorrimento verticale quando serve ed evita la comparsa di una barra orizzontale anche durante il movimento.

30 dicembre 2026 · #299. Per scegliere prima un gruppo e poi uno o più valori, importa anche `NestedSelect` da `src/components/Select`. Passa `label` per il comando e `groups` per le voci. Ogni gruppo ha `key`, `label`, `options`, `value` e `onValueChange`. Usa chiavi univoche e valori non vuoti. La scelta singola restituisce una stringa e chiude subito. Con `multiple: true` passa un array di chiavi e aggiorna le scelte a ogni gesto. Il pannello resta aperto. La ricerca rimane locale a ciascun livello. Indietro o Esc dal secondo livello tornano al primo. Esc dal primo restituisce il focus al comando.

Filtri usa lo stesso componente. Per un criterio già aperto alla modifica passa direttamente `group`. Suggerimenti, rimozione, valori iniziali e combinazione dei criteri appartengono a Filtri. Il campo Select semplice resta di sola scelta.

## Combobox

28 dicembre 2026 · Il titolare ha scelto **Assistita**. Usa Combobox per cercare un prodotto, un ingrediente o un fornitore in un catalogo ampio. Il campo editabile offre ricerca, filtraggio dinamico e completamento predittivo. Field e l’input nativo di Superficie conservano il focus. La lista usa opzioni, fondo di selezione, geometria e movimento di Select Sospesa. Solo la lista scorre con Brace. Il completamento è testo secondario in linea, senza animazione. Il tratto corrispondente nella voce ha maggior peso tipografico.

| Proprietà | Uso |
| --- | --- |
| `label`, `id`, `description`, `aria-describedby`, `placeholder`, `icon`, `size`, `surface`, `fullWidth` | Lente di ricerca predefinita, sostituibile con `icon`. Usa un invito specifico come «Cerca un prodotto». Senza `placeholder` compare «Cerca nell’elenco». Touch predefinita. Il nome accessibile viene dall’etichetta visibile. |
| `value`, `defaultValue`, `onValueChange`, `clearable` | Valore confermato come Select. Solo una voce abilitata può essere scelta. Cancella azzera anche la ricerca. |
| `inputValue`, `onInputValueChange`, `autoComplete` | Testo modificabile controllato oppure interno. Il suggerimento facoltativo (attivo di base) deriva da un prefisso di etichetta abilitata, con cursore in fondo, senza selezione o composizione. Destra completa e attiva quella voce senza selezionarla. Invio la conferma subito. Una modifica azzera la voce attiva. Con `loadOptions` il completamento mantiene i risultati già caricati fino alla prossima modifica. |
| `options`, `filter` | Voci e gruppi come Select, con `keywords` opzionali. Ignora accenti e maiuscole, privilegia i prefissi, mantiene i gruppi. Un predicato (voce, ricerca) sostituisce il filtro. Con false si usa l’ordine ricevuto. |
| `loadOptions`, `loading`, `emptyMessage`, `noResultsMessage` | Ricerca asincrona facoltativa (testo, AbortSignal) con risultati già filtrati. Solo l’ultima risposta può apparire. Passa in options le scelte iniziali. Distingui elenco vuoto, ricerca senza esito e caricamento. |
| `open`, `onOpenChange` | Apertura controllata o interna. Le frecce verticali attivano una voce. Invio la conferma. Nessuna prima scelta automatica. Escape, Tab, uscita e clic esterno scartano la ricerca e ripristinano l’etichetta confermata. Tab prosegue nell’ordine naturale. |
| `name`, `form`, `required`, `invalid`, `errorMessage`, `disabled` | Solo la scelta confermata partecipa al modulo. Il testo da solo non soddisfa required. Il reset ripristina i dati iniziali, il chiamante ripristina le proprietà controllate. Disabled esclude il campo. |
| `ref`, `autoFocus`, `onFocus`, `onBlur` | Riguardano l’input. aria-activedescendant indica la voce attiva. aria-selected indica la scelta. Lo stato accessibile comunica completamento, selezione ed esito della ricerca. |

Prova [Assistita nello Studio](docs/STUDIO.md#combobox). Testo libero, selezione multipla, azioni e destinazioni restano fuori dal componente.

## MultiSelect

31 dicembre 2026 · #319 sostituisce il fondo invertito di #305 per la sola scelta multipla, inclusi Filtri e NestedSelect. Il titolare ha scelto di conservare l’ordine originale e unire solo le scelte adiacenti con un fondo leggero. Le righe mantengono l’area di 48 px, un divisore sottile e gli angoli esterni arrotondati. Il simbolo appartiene alla riga.

31 dicembre 2026 · #328 applica la regola [Disabled](#disabled) anche alle opzioni di MultiSelect. Mantieni il + per una voce non selezionata e la × per una scelta confermata. Quando una voce è bloccata conserva la posizione del segno e l’eventuale icona iniziale. Usa la tinta Disabled delle opzioni per testo e icone sul fondo del menu. Il segno resta fermo e la riga non risponde al gesto. In colori forzati usa GrayText e conserva il contorno Highlight sulle scelte bloccate.

A campo chiuso mostra i primi nomi confermati in ordine di selezione e abbrevia le liste lunghe. Esprimi il totale in scelte anche durante la ricerca. Lascia libero il testo digitabile e mantieni le sole chiavi nel modulo. Separa i comandi collettivi dalla lista e lascia i conteggi nei nomi accessibili dei comandi.

28 dicembre 2026 · Il titolare ha approvato **Assistita** per più scelte. Campo Superficie, Field, completamento e opzioni di Combobox, geometria e movimento di Select Sospesa. Un contatore resta a destra della ricerca senza aumentare l’altezza. Niente chip. Solo la lista scorre con Brace. Filtri e azioni sono pulsanti esterni alla listbox multiselezione.

| Proprietà | Uso |
| --- | --- |
| `value`, `defaultValue`, `onValueChange` | Array di identificativi stringa. Ordine di selezione, un solo valore per chiave. Il chiamante aggiorna il valore controllato. |
| `options`, `filter`, `inputValue`, `onInputValueChange`, `autoComplete` | Voci, gruppi, ricerca e suggerimento come Combobox. La pagina corrente arriva in options. Con filter falso il chiamante filtra Tutte e scarta risposte superate. Selezionate cerca localmente anche tra le scelte delle pagine precedenti. Fornire le etichette iniziali, altrimenti fino al primo caricamento appare la chiave. |
| `showSelectedFilter`, `selectAll`, `clearable` | Di base mostra Tutte e Selezionate. Abilita separatamente aggiunta e cancellazione collettiva. Seleziona risultati comprende tutte le voci abilitate della pagina filtrata, incluse quelle fuori schermo. Deseleziona tutte azzera la selezione globale, anche fuori pagina e filtro. Mai risultati parziali. |
| `minSelected`, `maxSelected` | Limiti interi inclusivi (di base zero e nessun massimo). Al minimo non rimuovere altre voci. Con minimo positivo non azzerare. Al massimo lascia rimovibili le voci scelte. Una voce disabilitata è bloccata. Non troncare valori forniti dal chiamante. |
| `label`, `placeholder`, `icon`, `size`, `fullWidth`, `surface`, `description`, `errorMessage`, `emptyMessage`, `noResultsMessage` | Come Combobox. Distingui elenco vuoto, nessuna scelta e ricerca senza risultati. |
| `open`, `onOpenChange`, `loading`, `disabled` | Il menu resta aperto dopo ogni modifica e la ricerca torna vuota. In caricamento conserva i valori ed escludi azioni sui risultati in arrivo. Disabled esclude interazioni e invio. |
| `name`, `form`, `required`, `invalid` | Solo le chiavi confermate entrano nel modulo con nome ripetuto. Required richiede almeno una scelta alla verifica. Il reset ripristina i dati iniziali, a carico del chiamante se controllati. |

28 dicembre 2026 · Il titolare ha approvato la visualizzazione delle sole azioni collettive eseguibili. Nascondi l’aggiunta senza nuove voci, durante il caricamento o se il blocco supera il massimo. Nascondi l’azzeramento senza scelte, con minimo positivo o con scelte bloccate. Se mancano entrambe, togli anche la riga. Spiega in chiaro il limite, quante voci sono disponibili o come rimuoverle. La spiegazione resta testo e non chiude il menu.

Destra completa solo il testo. Frecce verticali e Invio esplorano e alternano le scelte abilitate. Tab raggiunge i comandi e prosegue fuori dal campo. Esc e uscita chiudono senza perdere scelte. Vedi [prove nello Studio](docs/STUDIO.md#multiselect).

## Filtri

29 dicembre 2026 · [Filters](src/components/Filters.tsx) combina più criteri su un elenco. «Aggiungi filtro» apre la ricerca dei criteri, poi quella dei valori. Per le opzioni usa nomi e chiavi univoci e valori non vuoti. La ricerca di Combobox ignora accenti e maiuscole. Il testo cercato rimane locale e non conferma una scelta.

Su richiesta del titolare, con `multiple: true` integra MultiSelect nella stessa superficie. Ogni scelta aggiorna subito l’elenco e lascia aperta la lista. Il valore del criterio è un array di chiavi. Senza selezioni il criterio non limita i risultati. Nella carta basta uno dei gusti scelti e devono valere anche gli altri criteri attivi. Con la scelta singola il valore resta una stringa e la lista si chiude alla conferma.

Indietro e ricerca condividono Control Height Touch e lo stesso allineamento. Al clic o al tocco la ricerca accetta subito il testo. In Filtri riserva il contorno e l’impulso alla navigazione da tastiera, anche quando si passa da un dispositivo all’altro a menu aperto.

Un criterio attivo mostra nome e valore. Button riapre la scelta, Action Button rimuove il criterio. Le due superfici Secondary condividono la geometria di Split Button. La proposta `suggestion` ha bordo tratteggiato e segno più fino alla conferma. Un filtro `boolean` si alterna direttamente e vale `true` solo quando è attivo. «Azzera filtri» compare da due criteri rimovibili in poi.

I criteri `readOnly` indicano con il lucchetto il contesto già applicato dalla pagina e non entrano nella selezione. I criteri `persistent` rimangono modificabili in testa. Un `defaultValue` valido sul singolo criterio rende la scelta obbligatoria. Senza valore iniziale, `emptyLabel` (di base «Tutti») permette di eliminare il vincolo conservando il comando.

Passa `filters` e, per la barra controllata, `value` con `onValueChange`. Inizializza la pagina con gli stessi criteri permanenti. Per la barra autonoma usa `defaultValue`. La pagina applica i criteri e comunica anche l’assenza di risultati. Vedi [esempi e verifica](docs/STUDIO.md#filtri).

## Date Picker

28 dicembre 2026 · Il titolare ha approvato **Navigatore Assistito** per una singola data civile. Usa Field e Superficie con le quattro altezze di Select. Il pulsante calendario apre la superficie Sospesa con ombra High, raggi concentrici e Brace se manca spazio. Mantieni sei settimane da lunedì e lo stesso ingombro per dodici mesi e dodici anni. Le frecce cambiano mese, anno o decennio secondo la griglia. Mese e anno spostano soltanto il riferimento.

28 dicembre 2026 · Il titolare ha approvato la sola selezione per **Disponibilità**. Con `selectionOnly` tutta la superficie è un comando come in Select. Clic, tocco, Invio, Spazio e ↓ aprono il calendario. Escludi digitazione, incolla e tastiera virtuale. I limiti valgono anche per la selezione. Negli altri esempi resta la digitazione assistita. **Data con limiti** permette di provare la scrittura con gli stessi giorni disponibili ed esclusi.

Il calendario segue `surface` anche sul fondo scuro. Applica la stessa palette a giorni, mesi, anni, comandi e Brace. Su scuro usa inchiostro chiaro, selezione Vermilion chiara e testo Disabled attenuato sul fondo uniforme. Preserva i rapporti di contrasto Disabled, gli ingombri, le ombre e il movimento. Questa scelta riguarda solo il calendario di Date Picker.

- `value`, `defaultValue` e `onValueChange` usano `YYYY-MM-DD` gregoriano, anni 0001–9999, o stringa vuota. Nessuna conversione di fuso. `locale` localizza i nomi, di base italiani. Il campo usa sempre GG/MM/AAAA. Accetta anche otto cifre e incolla ISO. Non aggiustare numeri impossibili, troncare cifre o sostituire date fuori dai limiti.
- `minDate` e `maxDate` includono gli estremi. `isDateDisabled` riceve la data civile. Un mese o anno senza giorni disponibili è disabilitato. `defaultMonth` (YYYY-MM o data intera) indica il punto di partenza a campo vuoto, altrimenti parti dalla selezione o da oggi. `open` e `onOpenChange` controllano il menu. `showToday` e `showOutsideDays` sono attivi di base. `clearable` aggiunge i comandi Cancella.
- `label`, `id`, `description`, `placeholder`, `fullWidth`, `surface` e `size` seguono i campi condivisi. `required` richiede la data. `invalid` ed `errorMessage` segnalano l'esito esterno. Il controllo visibile convalida la bozza. Solo il valore coerente e confermato partecipa al modulo con `name`. Il reset torna a defaultValue. Il chiamante ripristina le proprietà controllate.
- Invio e uscita dal campo confermano il testo valido. Esc ripristina la conferma precedente. La scelta del giorno o Oggi conferma subito. Il contorno Action Primary identifica la scelta, la sottolineatura il periodo corrente, Impulso Soft il focus. Mantieni separati Hover, Active e selezione. Nei tre livelli applica la [regola Disabled](#disabled) del menu anche alla pressione, senza fascia di fondo. Il campo disabilitato conserva segni e geometria, senza focus o dati nel modulo.

Vedi [prove in Studio](docs/STUDIO.md#date-picker).

## Time Picker

28 dicembre 2026 · **Navigatore Assistito** per un solo orario di 24 ore. `TimePicker` e [Date Picker](#date-picker) usano lo stesso campo `PickerField`, il posizionamento di Select, la gestione del focus di `usePickerMenu` e le superfici di `Picker.css`. Le tre griglie occupano lo stesso spazio. Tieni il fondo uniforme sulle celle [Disabled](#disabled), anche durante la pressione. Il bordo identifica la scelta confermata. Cursore da tastiera e bozza sono indipendenti.

- `value`, `defaultValue` e `onValueChange` usano `HH:mm` da 00:00 a 23:59 o la stringa vuota. Nessuna data associata. Scrivi quattro cifre o incolla l’orario formattato. Invio e uscita dal campo confermano solo un testo valido. Esc annulla la bozza. `clearable` aggiunge Cancella.
- `minTime` e `maxTime` includono gli estremi. Quando l’inizio supera la fine, solo `allowOvernight` consente di attraversare mezzanotte. Per esempio dalle 22:15 alle 02:30 sono ammessi gli orari dalle 22:15 in poi e fino alle 02:30 incluse. Due estremi uguali indicano un solo minuto.
- `minuteStep` è un intero da 1 a 60, di base 1, con incrementi dal minuto 00 di ogni ora. `isTimeDisabled` esclude altri orari. Limiti malformati e incrementi non validi impediscono la scelta. `showNow`, attivo di base, mostra Adesso. Leggi l’orologio locale e disabilita il comando se il minuto corrente non è ammesso. Non arrotondare.
- `open` e `onOpenChange` controllano il menu. Ore presenta 24 celle. Scegliere 20 scrive la bozza 20: e apre sei gruppi. 30–39 porta a dieci orari da 20:30 a 20:39. Solo il minuto finale conferma e chiude. Disabilita ore e gruppi senza minuti ammessi. I comandi superiori consentono di tornare sui propri passi.
- `label`, `placeholder`, `description`, `size`, `fullWidth`, `surface` e `id` seguono Date Picker. `required` richiede un valore. `invalid` ed `errorMessage` indicano un errore esterno. `disabled` esclude il controllo dal modulo. Una bozza incompleta, non ammessa o diversa dalla conferma blocca l’invio e non espone il vecchio valore con `name`. Il reset ripristina defaultValue. Il chiamante ripristina i valori controllati.

Vedi [prove in Studio](docs/STUDIO.md#time-picker).

## Checkbox Elastica

28 dicembre 2026 · Scelta del titolare. L’indicatore quadrato ha un raggio dedicato di 6 px alla base di 16 px. L’export Figma passa da S a M. In `geometry.css` il token condiviso `--radius-indicator` sottrae Border Strong a Radius M. Il bordo interno e Impulso Soft seguono il profilo. Le aree interattive usano Control Height, con minimo Touch su puntatori grossolani.

| size | Quadrato | Area minima con mouse |
| --- | ---: | ---: |
| compact | Icon S · 16 px | 32 px |
| default (iniziale) | Icon M · 20 px | 40 px |
| touch | Icon L · 24 px | 48 px |
| large | Icon L · 24 px | 56 px |

- Usa `label` per il nome visibile. L’intera riga attiva l’input nativo. Il quadrato resta allineato alla prima riga del testo. `surface` sceglie light o dark. Fondo neutro a riposo, scuro con segno chiaro quando selezionato o parziale.
- Scegli `checked` con `onCheckedChange(boolean)` oppure `defaultChecked`. `indeterminate` controlla la proprietà nativa e il trattino. Il valore booleano determina invio e obbligatorietà. Il chiamante aggiorna le proprietà controllate anche al reset.
- `name`, `value`, `form`, `required`, `disabled`, `ref`, attributi ARIA ed eventi raggiungono l’input. Field associa `description` ed `errorMessage`. `invalid` blocca la validazione nativa anche con la casella spuntata.
- Per la selezione collettiva conta solo le opzioni abilitate. A zero scelte lascia vuoto, con parte delle scelte mostra il trattino, con tutte mostra la spunta. A lista utile vuota disabilita il comando. Conserva le opzioni bloccate. Valida il gruppo sul fieldset, separatamente da ciascun required.

Vedi [movimento](docs/MOTION.md#checkbox-elastica) e [prova in Studio](docs/STUDIO.md#checkbox).

## Radio Button Nucleo Elastico

28 dicembre 2026 · Scelta del titolare. `RadioGroup` raccoglie opzioni `RadioButton` con valori stringa distinti. Un solo valore selezionato. Il browser gestisce Tab, frecce e Spazio attraverso input radio con lo stesso nome. Una seconda pressione sulla scelta corrente la conserva. Le voci disabilitate sono escluse dalla navigazione e dai dati del modulo.

- Il diametro e l’area interattiva seguono la [scala di Checkbox](#checkbox-elastica). Usa Radius Full. Su entrambi i fondi conserva la superficie neutra chiara, il bordo scuro e il nucleo scuro di metà diametro. Per Disabled attenua il riempimento chiaro, il bordo e il nucleo con i token condivisi. Impulso Soft segue il cerchio. Vedi [movimento](docs/MOTION.md#radio-button-nucleo-elastico).
- Ogni opzione ha `value`, `label`, `description`, `disabled`, `id`, attributi ARIA, eventi e ref dell’input. Il testo può andare a capo. La scelta e l’obbligatorietà appartengono al gruppo.
- Il gruppo accetta `value` con `onValueChange` oppure `defaultValue`. Al reset il chiamante ripristina il valore controllato. Usa un `name` distinto per ogni gruppo del modulo. Fuori dai moduli puoi ometterlo e usare il nome generato. `form` associa anche un modulo esterno.
- `label` identifica il gruppo, `description` lo descrive. `size` parte da default, `orientation` da vertical. Horizontal torna a capo quando manca spazio. `surface` sceglie light o dark. `disabled` blocca il gruppo. `required` richiede una scelta disponibile, `invalid` blocca la conferma, `errorMessage` spiega l’errore una sola volta sul gruppo. Per riservare lo spazio del messaggio anche nei gruppi facoltativi passa `errorMessage` fin dal primo render.

## Choicebox

29 dicembre 2026 · Usa [Choicebox](src/components/Choicebox.tsx) per confrontare poche opzioni quando la descrizione cambia la scelta. Se basta il nome usa Radio Button o Checkbox. Il riferimento [Geist](https://vercel.com/geist/choicebox) riguarda la funzione. In Loruni ogni scheda ha Radius Card, Spacing 16, Label M e Body S. Il titolo, il testo e lo spazio interno attivano lo stesso input. Tieni fuori link e pulsanti.

- Assegna un nome al gruppo con `label`. Ogni elemento di `options` richiede un `value` univoco, `label` e `description`. Usa `name` distinti tra gruppi nello stesso modulo. `surface` segue il fondo locale.
- La scelta singola usa RadioGroup e una stringa. Con `multiple` usa Checkbox e un elenco di stringhe. Imposta `defaultValue` per il valore iniziale o gestisci `value` e `onValueChange` insieme. In modalità controllata il chiamante gestisce anche il reset.
- `disabled` vale per il gruppo o per la singola opzione. Spiega il motivo vicino alle scelte. Conserva selezione e geometria. Le opzioni bloccate restano fuori da Tab e dai dati del modulo. Il segno nativo distingue la selezione anche senza il colore del bordo. Per testi e confronto nello Studio segui la [regola generale Disabled](#disabled).

## Switch Scatto

28 dicembre 2026 · Scelta del titolare. `Switch` usa un input checkbox con `role="switch"` e un’etichetta Field. In Off il cursore chiaro sta a sinistra e il tratto è orizzontale. In On il cursore sta a destra e il tratto è verticale. 29 dicembre 2026 · #208. A riposo lo Switch spento e la capsula a tre scelte riprendono il fondo del sito in testata e negli esempi. Usa Surface Default (#FAFAFA) sul chiaro e Brand Dominant (#1D1D21) sullo scuro. Il binario acceso usa #1D1D21 sul chiaro e #D8D8D9 sullo scuro. Mantieni l’ombra Low salvo il caso bianco su bianco descritto sotto. Conserva entrambe le indicazioni anche con i colori Disabled e di sistema. Impulso Soft segue il profilo Full della capsula.

| size | Capsula | Cursore | Area minima con mouse |
| --- | ---: | ---: | ---: |
| compact | 36 × 20 px | 14 px | 32 px |
| default | 44 × 24 px | 18 px | 40 px |
| touch | 48 × 28 px | 22 px | 48 px |
| large | 56 × 32 px | 24 px | 56 px |

- Dimensioni alla base di 16 px. Centra il cursore sulla semicirconferenza di arrivo. La riga cliccabile ha un minimo Touch sui puntatori grossolani. `labelPosition` posiziona il testo prima (`start`) o dopo (`end`, predefinito) la capsula. `surface` sceglie light o dark.
- Disabled, variante B approvata il 28 dicembre 2026. Fondo, bordo e tratto hanno lo stesso colore. Dal 29 dicembre 2026 sul chiaro usa per Switch la miscela di neutri 400/500 (#A9A9AB) per il fondo e 800/950 (#3B3B3E) per il cursore. Sullo scuro usa la coppia inversa della traccia (miscela 800/600 e 400/300). Per le etichette applica la [regola generale Disabled](#disabled). Il rapporto tra il fondo bloccato e ciascuno dei due stati disponibili deve raggiungere almeno 1,60 sul chiaro e 2,30 sullo scuro. Almeno 4,5 per cursore e tratto. Niente ombra o risposta alla pressione.
- Se una o due delle tre scelte sono bloccate, applica solo alle loro icone `--link-disabled` (Border Subtle sul chiaro, Text Secondary sullo scuro). Mantieni il fondo continuo e un solo cursore. Verifica almeno 3 a 1 tra la stessa icona disponibile a riposo e bloccata, misurando il colore effettivo dopo la fusione sullo scuro. In colori forzati usa GrayText.
- Usa `checked` con `onCheckedChange(boolean)` oppure `defaultChecked`. Il chiamante ripristina il valore controllato al reset. Tab porta il focus e Spazio cambia la scelta. Dal 29 dicembre 2026 la capsula di default è senza testo visibile. Assegna un nome stabile con `aria-label`. Passa `label` per mostrare esplicitamente il testo. `description` si aggiunge ad aria-describedby.
- `id`, `name`, `value`, `form`, `disabled`, `required`, ref ed eventi raggiungono il controllo nativo. Solo On abilitato entra nel modulo. Due soli valori, senza stato parziale, di errore o di caricamento dedicato.

29 dicembre 2026 · Con `options`, `Switch` offre tre scelte esclusive con nomi, icone e valori definiti da chi lo usa. `ThemeSwitch` configura questa variante in testata con dispositivo, sole e luna da sinistra a destra. Il cursore circolare bianco si centra sull’icona scelta. Le icone restano visibili al posto del tratto. Usa un gruppo con nome accessibile, tre radio nativi, un solo ingresso con Tab, selezione con le frecce e focus Impulso Soft. Sono disponibili le stesse quattro misure. `disabled` su una o due opzioni attenua solo le icone interessate e le esclude da clic, tocco e tastiera. Con il gruppo o tutte le opzioni disabilitate usa la palette Disabled di Switch e lascia riconoscibile la scelta. Conserva il contratto binario senza `options`.

29 dicembre 2026 · #218. In testata e negli esempi usa Cursor su tutta l’area di ogni scelta, con Hover, Press e Disabled. Mantieni il puntatore di sistema su touch, con movimento ridotto o colori forzati. Sulla barra a tre scelte le icone disponibili riprendono il colore di Link disabilitato del fondo opposto, Text Secondary (#454548) sul chiaro e Border Subtle (#BDBDBE) sullo scuro. Sul disco bianco mantieni il segno scuro. Solo per il disco bianco su fondo bianco, sia a due sia a tre scelte, usa le misure di Low con opacità del 18% anziché del 12%. Lascia senza ombra i cursori disabilitati.

29 dicembre 2026 · La scheda Switch si trova in Azioni e navigazione dopo Split Button. Mostra scelte immediate, un esempio a tre scelte, le quattro misure, la posizione dell’etichetta e gli stati bloccati. In Dimensioni mantieni i nomi delle misure accessibili senza stamparli accanto alle capsule. In Disabilitato mostra i due Switch binari bloccati e un solo esempio con una delle tre opzioni disabilitata. Evita intestazioni per fondo o stato. Riserva il modulo alle prove isolate. La demo a tre scelte simula la scelta e non modifica il tema dello Studio. Per il cambio reale usa la testata. Se la scelta avvia un caricamento, affianca lo Shaker Parisienne al messaggio di stato e lascia disponibile lo Switch per annullarlo.

Vedi [movimento](docs/MOTION.md#switch-scatto) e [prova in Studio](docs/STUDIO.md#switch).

## Slider Superficie

28 dicembre 2026 · Scelta del titolare. Un solo valore su un input range nativo. Il riempimento scuro termina sotto il cursore chiaro. Traccia, riempimento e cursore condividono il centro alle due estremità e usano Radius Full. Impulso Soft segue l’area interattiva. Su fondo chiaro e scuro mantieni il bordo distinguibile, la scala di Field e i colori Disabled condivisi.

| Misura | Traccia | Area minima |
| --- | --- | --- |
| Compact | 16 px | 32 px |
| Default | 20 px | 40 px |
| Touch | 24 px | 48 px |
| Large | 32 px | 56 px |

Con puntatore grossolano riserva almeno Touch. Mantieni indipendenti passo e tacche. Le cifre di ogni tacca e limite restano su una sola riga, compresi 100 e 10 a destra. Riserva lo spazio per il valore e i decimali in modo che la lunghezza della traccia resti costante.

Usa `value` con `onValueChange` oppure `defaultValue`. `onValueCommit` conferma la modifica al termine del gesto o della sequenza di tasti. Il formato visivo e quello annunciato possono includere un’unità. Il valore nel modulo resta numerico. Vedi [movimento](docs/MOTION.md#slider-superficie) e [prova](docs/STUDIO.md#slider).

## RangeSlider Superficie

28 dicembre 2026 · Richiesta del titolare. Due cursori sulla stessa traccia di Slider, con il riempimento fra i centri e la stessa [risposta elastica](docs/MOTION.md#slider-superficie). Il punto più vicino alla pressione determina quale estremo muovere. Minimo e massimo conservano l’ordine e possono coincidere. Da quel punto trascina a sinistra per abbassare il minimo o a destra per alzare il massimo. Con Tab raggiungi prima il minimo e poi il massimo. Home ed End si fermano ai limiti del singolo estremo.

`value`, `defaultValue`, `onValueChange` e `onValueCommit` usano una coppia di numeri. Il modulo contiene due valori con lo stesso `name`, leggibili con `FormData.getAll`. Ogni estremo ha nome accessibile, limiti aggiornati, descrizione e valore formattato. Il primo usa `id`, il secondo aggiunge `-max`.

31 dicembre 2026 · #311. Il titolare approva la variante A per **entrambi gli slider** disabilitati. Traccia e cursori riprendono il fondo di Input disabilitato (#F6F6F6 su chiaro, #252529 su scuro). Per il tratto selezionato, l’etichetta, la scala e il valore esterno usa `--disabled-label` (#BDBDBE su chiaro, #454548 su scuro). In colori forzati usa Canvas per traccia e cursori, GrayText per il profilo completo della traccia, il riempimento e i testi. Conserva geometria e posizione senza ombre o risposta al gesto. Confronta le tinte esatte nei due temi secondo la [regola Disabled](#disabled).

## File Upload

28 dicembre 2026 · Il titolare ha approvato **Superficie** (campo e lista), **Deposito** (rilascio esteso) e **Raccolta** (griglia) solo come simulazione in Studio con contratto di sicurezza. Riusa Field, le superfici di Select, Button, Impulso Soft, il rimbalzo elastico e Brace sui due fondi. Al limite mantieni la rimozione. Il deposito ha sempre un’alternativa da tastiera.

31 dicembre 2026 · #310. In Campi disabilitati mostra una volta ciascuna delle tre modalità, secondo la regola [Disabled](#disabled). Per il singolo file usa [Error](#error) Small accanto ai dati del file. Spiega il motivo del rifiuto una sola volta e offri Riprova solo per un errore temporaneo recuperabile. Per gli errori di selezione usa Field. Dopo la rimozione del file elimina anche il relativo errore.

I file locali restano Selezionati, senza invio, anteprima, progresso o approvazione. Solo i campioni dichiarati possono mostrare gli stati successivi. La fine del trasferimento porta a Verifica. Solo dopo esito positivo si vede l’anteprima di esempio. Nessun PDF reale senza CDR. Vedi [contratto e condizioni per la produzione](docs/FILE-UPLOAD.md).

## Feedback

30 dicembre 2026 · Usa Icon Circle Medium per i quattro giudizi. Dalla faccina arrabbiata al sorriso più ampio mostra Error, Warning, Info e Success. Conserva espressioni diverse, i nomi dei radio e Tooltip. Il cerchio scelto è pieno. Durante l’invio usa Disabled e mantieni riconoscibile la scelta. Il bersaglio misura 40 px e sale a 48 px sui dispositivi touch.

29 dicembre 2026 · Il titolare ha scelto MessageSquareText per il prefisso e il suffisso di Feedback. Il fumetto segue il colore del testo su entrambi i fondi e resta fermo durante l’Onda. Confronta le due posizioni sulla stessa riga in «Prefisso e suffisso».

29 dicembre 2026 · [Feedback](src/components/Feedback.tsx) raccoglie un commento e un giudizio facoltativo su quattro livelli. Il pulsante Outline apre il pannello Menu. Con `inline` il modulo resta in pagina su Base. Usa `prefixIcon` o `suffixIcon` per affiancare il nome del pulsante. I giudizi sono radio nativi con etichette accessibili e indicatori elastici. Sul materiale scuro il fondo Dominant distingue i campi dalla superficie.

Il commento richiede almeno un carattere diverso dagli spazi. Se `topics` contiene scelte, Select richiede anche un argomento. `onSubmit` riceve testo, giudizio, argomento ed eventuali `metadata` di contesto. Durante l’attesa blocca il doppio invio. Conserva la bozza alla chiusura o in caso di errore. All’esito positivo svuota i campi e riporta il focus al pulsante se il pannello è aperto. In linea mostra la conferma nel modulo. Le [demo dello Studio](docs/STUDIO.md#feedback) simulano l’invio senza rete o persistenza.

## Logo

Usa il selettore condiviso `Brand`, disponibile anche come `Logo` da `src/components/Brand.tsx`.

```tsx
<Logo variant="wordmark" tone="paper" />
<Logo variant="full" tone="ink" />
<Logo variant="icon" tone="paper" background="solid" decorative />
```

In header, footer e altre collocazioni piccole usa `wordmark` senza diciture sotto, oppure `icon` per il solo simbolo. Riserva `full` ai formati grandi.

30 dicembre 2026 · Sui gradienti preferisci il pittogramma `outline` con fondo trasparente. Il contorno disegna la cerchia di Loruni e lascia vedere il movimento suggerito dal gradiente sfocato al suo interno. Mantieni nitido il tratto e verifica che sia leggibile anche nei formati piccoli.

Scegli `ink` (Nero) su chiaro o `paper` (Bianco) su scuro. Il fondo predefinito è trasparente. `solid` conserva la tavola quadrata con il suo fondo originale. Imposta solo la larghezza e lascia l’altezza automatica. Usa `decorative` se il contesto identifica già il marchio.

| Variante | Tipo nell’export corrente |
| --- | --- |
| full | Nero → Logo Completo, Bianco → Logo Orizzontale |
| horizontal | Nero → Logo Orizzontale, Bianco → Logo Completo |
| vertical | Logo Verticale |
| wordmark | Logotipo |
| icon | Pittogramma |
| outline | Outline Pittogramma |
| badge | Badge |

Il 26 dicembre 2026 il titolare ha precisato che la variante dipende dalle diciture. Il logo completo include «cocktail bar» e «for unique drinks». L’orizzontale include solo «COCKTAIL BAR». Vale per entrambi i toni, con fondo originale e trasparente. I nomi dei file bianchi nell’export corrente sono invertiti. Il generatore corregge l’abbinamento conservando i nomi e i tracciati originali.

Nessun ridisegno o filtro. I 28 originali SVG sono in `Logo/SVG/`. L’unico PNG serve per Apple e il manifest. Per le schede del browser il titolare ha scelto `Logo/Logo Nero.ico` in modalità chiara e `Logo/Logo Bianco.ico` in modalità scura. `pnpm brand:sync` genera `public/favicon.ico` e `public/favicon-dark.ico` e aggiorna gli URL in base al contenuto. Sito e Studio usano `prefers-color-scheme`, anche al cambio di tema. Il vecchio ICO rimane solo tra gli originali, fuori dalle build.

## Aggiornamenti

1. Sostituisci l’export in `design/` e gli originali cambiati in `Logo/`. Mantieni i nomi dell’export. Verifica le licenze se cambiano i font locali in `public/fonts/`.
2. Esegui `pnpm design:sync` per gli stili e `pnpm brand:sync` per i loghi. Il primo rimuove l’azione esclusa dalla copia di progetto. Per nuove geometrie misura l’ingombro e aggiorna i canvas trasparenti in `scripts/brand-assets.mjs`.
3. Controlla il diff dei derivati, il manifest [brand-assets.json](docs/brand-assets.json) e `pnpm check`. Verifica home, menu mobile, consenso, informative e pagina logo su desktop e mobile con tastiera e movimento ridotto. Non modificare a mano i file generati.
