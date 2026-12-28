export function ControlChoice() {
  return <>
    <h2>Quale controllo usare</h2>
    <p>Scegli in base a cosa succede all’attivazione. Tutti hanno Default, Hover, Active e Focus visible. Active dura quanto la pressione.</p>
    <ul>
      <li><strong>Button</strong> esegue un comando, come «Apri menu» o «Ripristina». Usa variant, size e fullWidth. Solo qui puoi mostrare Disabled, Loading e Confirmed. Per tornare indietro nella cronologia usa un pulsante.</li>
      <li><strong>Link</strong> rimanda a un contenuto, come una guida citata nel testo. Indica href e scegli inline o underlined. Solo il browser decide quando mostrare Visited.</li>
      <li><strong>NavigationLink</strong> guida lungo un percorso, come «Successivo» o «Torna a Fondamenti». Usa href e, se serve, surface, size e fullWidth. Current indica la posizione in un menu o indice e resta visibile dopo la pressione. Una chiamata all’azione o una freccia di ritorno non segnano la posizione.</li>
    </ul>
    <p>Usa un’ancora con una destinazione reale anche se ha l’aspetto di un pulsante. Evita ruoli sostitutivi, comandi sui link e controlli annidati, anche nelle icone. I marchi e i salti al contenuto conservano le ancore native per mantenere il disegno del marchio e la gestione del focus.</p>
  </>
}
