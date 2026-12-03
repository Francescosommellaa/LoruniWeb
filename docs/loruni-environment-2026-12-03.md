# Nomi e ambiente Loruni — verifica del 3 dicembre 2026

| Ambito | Percorso e repository correnti |
| --- | --- |
| Gestionale | `A:/LoruniApps` — `Francescosommellaa/LoruniApps` |
| Sito | `A:/LoruniWeb` — `Francescosommellaa/LoruniWeb` |
| Laboratorio design privato | `A:/LoruniStudio` — `Francescosommellaa/LoruniStudio` |
| Memoria Loruni | `A:/LoruniBrain`, accesso esclusivamente MCP |
| Server MCP | `A:/LoruniBrain-mcp`, configurazione Codex aggiornata |

I remote Apps/Web sono stati verificati con Git e metadati GitHub privati.
I nomi precedenti nei report storici non sono stati riscritti retroattivamente.
La configurazione del coordinatore accetta i vecchi file Apps e li normalizza
in memoria al nome canonico; le prove CI richiedono ancora repository, SHA,
branch, evento, workflow e conclusione esatti. Nessun token o feed è stato copiato.

`Loruni-ui-audit`, `Loruni-ui-baseline` e `Loruni-ui-final` sono worktree Git del
gestionale, non skill. Consentono checkout separati per audit e confronto prima/
dopo. I metadati dopo la rinomina sono stati riparati con `git worktree repair`.
Audit contiene lavoro locale preesistente; baseline e final erano puliti al
controllo. Non servono per eseguire il prodotto e non diventano comuni al sito
per aver tolto Apps dal nome. Sono stati conservati integralmente.

Codex conserva ancora una vecchia voce progetto `A:/Loruni`: il tool disponibile
non consente correggerne il percorso. Aprire `A:/LoruniWeb` come progetto attuale;
non è stata modificata direttamente la base dati dell'app desktop.

Il Brain ora distingue `apps`, `web` e `general`. Le note correnti guidano verso
fonti brevi; l'archivio entra solo su richiesta storica. Default 3 file, estratti
entro 6000 caratteri complessivi, senza caricare tutto il vault. La stessa query
generale limitata a 2 file è passata da 8160 a 4159 caratteri nella prova; questo
non misura token o costo. Fonti del repository restano da verificare a ogni task.
Gli AGENTS prescrivono lettura iniziale, classificazione, persistenza e registro
finale: il sistema agevola e controlla i prerequisiti, non può garantire da solo
che ogni futura IA aggiorni correttamente la memoria. I test MCP usano fixture
temporanee, non accesso diretto al vault reale.

La libreria centrale sperimentale è stata ritirata secondo l'alternativa richiesta.
Le skill operative sono locali ai repository, con inventario per ambito nelle
rispettive guide. Le installazioni globali personali non sono state modificate.

Verifiche finali: Apps isolato `pnpm check` PASS (188 test, 33 governance);
Web `pnpm check` PASS; Studio `npm run check` PASS e avvio browser desktop
con preview Changelog caricata, 39 link, nessun errore pagina o risposta HTTP.
Non è una regressione visiva o un collaudo di accessibilità. Nel checkout Apps
principale `skills-check` PASS, mentre il catalogo è bloccato da nove file
Cassa/Admin concorrenti senza descrizione; nessuna correzione estranea applicata.
