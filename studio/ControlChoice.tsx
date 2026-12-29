export function ControlChoice() {
  return <>
    <h2>Quale controllo usare</h2>
    <p>Scegli in base a cosa succede all’attivazione. Tutti hanno Default, Hover, Active, Focus visible e Disabled. Active dura quanto la pressione.</p>
    <ul>
      <li><strong>Button</strong> esegue un comando, come «Apri menu» o «Ripristina». Usa variant, size e fullWidth. Solo Button può mostrare Loading e Confirmed. Per tornare indietro nella cronologia usa un pulsante.</li>
      <li><strong>Link</strong> apre una pagina esterna, un recapito o un riferimento nel testo, anche interno. Indica href e scegli inline o underlined. Solo il browser decide quando mostrare Visited.</li>
      <li><strong>NavigationLink</strong> collega le pagine del sito e dello Studio, come «Successivo» o «Torna a Fondamenti». Usa href e, se serve, surface, size e fullWidth. Current indica la posizione in un menu o indice e resta visibile dopo la pressione. Una chiamata all’azione o una freccia di ritorno non segnano la posizione.</li>
    </ul>
    <p>Indica sempre una destinazione reale. In Disabled, Link e NavigationLink mantengono il nome e rimuovono l’indirizzo dall’ancora. Evita ruoli sostitutivi, comandi sui link e controlli annidati, anche nelle icone. I marchi e i salti al contenuto conservano le ancore native per mantenere il disegno del marchio e la gestione del focus.</p>
  </>
}
