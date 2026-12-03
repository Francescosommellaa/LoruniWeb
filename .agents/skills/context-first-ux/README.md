# Context-first UX — v1.0.0

Skill riutilizzabile per Codex. Originale, ispirata a casi pubblici di Breccia e a metodologie UX documentate. Non è affiliata al designer. La skill è in inglese per uso trasversale negli agenti; Codex deve rispondere nella lingua dell'utente. Non richiede servizi esterni o dipendenze; usa gli strumenti autorizzati già disponibili.

## Installazione

Estrai l'intera cartella `context-first-ux`, preservando `SKILL.md` e le sottocartelle. In Codex chiedi a `$skill-creator` di installare questa skill nel progetto o nel percorso skill supportato dalla versione in uso. Non incollare solo SKILL.md: i riferimenti sono parte del pacchetto. Per uso nel solo progetto, preferisci lo scope repository. Verifica che il nome `context-first-ux` sia riconosciuto e richiamabile come `$context-first-ux`. Non sovrascrivere una skill già esistente senza confronto.

## Primo utilizzo

`$context-first-ux Analizza la UX di [vista]. Prima di implementare, consulta il repository e la documentazione della vista. Chiedimi soltanto ciò che può cambiare davvero il progetto. Individua le principali fonti di frustrazione, confronta alternative e definisci i criteri di verifica.`

Per una semplice correzione locale basta richiamare la skill e descrivere il difetto. Per una riprogettazione ampia lavora per vista o flusso. Il file opzionale `references/loruni-example.md` contiene il contesto Loruni noto al 1 dicembre 2026: il repository resta la fonte corrente.

## Compatibilità con altre skill

Context-first UX stabilisce il problema, il modello di interazione e i criteri di accettazione. Impeccable, Taste ed Emil Kowalski possono contribuire a rifinitura, estetica e animazioni, quando coerenti con il contesto; non sostituiscono le decisioni funzionali. Usa il design system di progetto per i componenti. Non sono dipendenze obbligatorie.

## Stato

Pacchetto iniziale; struttura e riferimenti locali verificabili. I 12 casi in `evals/` sono scenari di regressione da eseguire su Codex con e senza skill, non risultati già ottenuti. Non è dimostrata superiorità empirica su altre skill. Nessuna modifica al repository Loruni effettuata da questo pacchetto.
