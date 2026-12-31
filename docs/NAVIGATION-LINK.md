# NavigationLink

28 dicembre 2026 · Specifica del titolare. Integra [Design](../DESIGN.md#navigationlink)
e conserva il [movimento approvato](MOTION.md#navigationlink).

Dal 29 dicembre 2026 usa Link per destinazioni esterne o riferimenti nel testo, NavigationLink per navigare tra le pagine
e Button per un’azione. «Torna a Fondamenti» ha un indirizzo preciso.
«Torna indietro» nella cronologia è un comando. Non annidare mai elementi
interattivi, neppure nelle icone o nelle copertine.

| Proprietà | Uso |
| --- | --- |
| `href` | Indirizzo obbligatorio anche in Disabled. Quando disponibile l’ancora lascia al browser Invio, menu contestuale e apertura in un’altra scheda. |
| `disabled` | Dal 29 dicembre 2026, come Link, conserva il nome e la geometria. L’ancora espone `role="link"` e `aria-disabled="true"` senza href, Tab, Current o gesti attivi. Usa la stessa regola su voci semplici, icone, superfici e collegamenti con Scia. |
| `children` | Testo che identifica la destinazione. Nelle schede senza superficie sono ammessi anche contenuti illustrati non interattivi. |
| `aria-current` | `page` per la pagina aperta. Per gli indici con alias o sottopagine passa il valore calcolato dal router a ogni voce, `undefined` per le altre. Per i menu senza router usa `matchLocation` per confrontare l’indirizzo esatto, frammento incluso. Senza queste proprietà non viene indicata la posizione. Non usarle su CTA, ritorni e direzioni. |
| `icon`, `iconPosition` | Icona Lucide facoltativa. `start` per il ritorno, `end` di default. Per la sola icona ometti il testo. Anche `only` resta valido. |
| `aria-label` | Obbligatorio per la sola icona in assenza di `aria-labelledby` riferito a un testo visibile. |
| `surface` | Omettila per le voci semplici. Usa `primary` e `secondary` per dare evidenza, `ghost` per i ritorni. |
| `size` | `small`, `medium`, `large` seguono Label, icona e altezza del controllo (32, 40, 48 px alla base di 16 px). Su touch almeno 48 px. Senza taglia esplicita Ghost usa Medium, Primary e Secondary Large. Le voci semplici ereditano il carattere del menu e conservano l’altezza touch. |
| `fullWidth` | Occupa la larghezza disponibile. Altrimenti la sola icona è quadrata. |

Il contenitore decide ordine, direzione, spazi e ritorno a capo. Lascia almeno
4 px liberi per Impulso Soft. In ogni menu usa una sola voce per destinazione.
Il menu può non contenere la pagina corrente. Non usare l’ultimo clic come
fonte e non segnalare le visite. Per le route gestite via pushState o
replaceState passa la posizione risolta dal router. Il selettore del sito
identifica l’ambiente corrente con `true`, distinto dalla pagina.

La posizione resta visibile a riposo, al passaggio, durante la pressione
e al focus. La barra e l’indice mantengono gli indicatori propri. Sulle
superfici un tratto fisso interno resta sopra l’onda, separato dal focus
esterno. Niente spunte di conferma. «Scorri» e «Scegli il tuo gusto» usano `scia="plain"` e `scia="underlined"` rispettivamente. Il footer, Banner interno e le due anteprime Cursor conservano il trattamento Scia precedente. Nessun percorso assume il colore di visita.

## Prova

29 dicembre 2026 · La scheda condivide il template di Button e Link. Esegui
`node scripts/check-navigation-docs.mjs <percorso-playwright>` per il codice,
le ancore, l’indicatore della barra e le diciture cliccabili delle direzioni.
Mantieni le tre taglie separate dalle tre varianti a misura media. Ripeti
solo le varianti senza icona in Disabilitato. La prova isolata mantiene
il confronto completo dei menu, degli stati e delle dieci coppie.

Dopo le due build locali esegui `node scripts/check-navigation-link.mjs <percorso-playwright>`
e `node scripts/check-navigation-states.mjs <percorso-playwright>`. A 1440 × 960,
390 × 844 e 320 × 740 apri `#componenti/navigation-link`, ricarica, attiva
Carta con Invio o tocco e controlla che cambi solo il menu locale.
Usa le direzioni di catalogo per provare Indietro e Avanti. Verifica una voce corrente
per menu, nome della sola icona, contorno, tenuta, inversione, contrasto,
ingombri e arresto dell’onda al cambio della preferenza di movimento.
Controlla sulla landing anche il passaggio diretto fra frammenti. Il controllo
del menu contestuale verifica che il browser riceva l’evento senza cancellazione.
