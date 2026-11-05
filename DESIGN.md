# Base visiva di avvio

Stato: implementazione iniziale del 2026-11-05, non approvazione della direzione finale del sito.

I soli elementi di identità confermati sono nome e artwork fornito in `Logo/`. Il bianco e nero della schermata iniziale deriva dai loghi, con un carattere Manrope self-hosted come scelta provvisoria di implementazione. Non è una nuova brand guideline approvata.

`src/index.css` contiene i token di superficie, testo e gutter; `src/App.css` compone la schermata. `src/components/Brand.tsx` sceglie i derivati del logo per ruolo e tono. La dimensione appartiene al consumer; nessun filtro CSS o stretch sui marchi.

Entrata finita di testo e simbolo via GSAP; feedback del pulsante via Motion. Default leggibile prima e dopo le animazioni. Reduced motion rende statica la pagina e disabilita il replay. Nessuna animazione infinita o scroll artificiale.

I suggerimenti delle skill, compresi palette e font generati, sono proposte. Non prevalgono sul brief Loruni e non aggiungono requisiti o contenuti al sito.
