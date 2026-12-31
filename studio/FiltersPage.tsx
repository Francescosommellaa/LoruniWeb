import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Base } from './filtri/Base'
import base from './filtri/Base.tsx?raw'
import { Esempio as Multipli } from './filtri/Multipli'
import multipli from './filtri/Multipli.tsx?raw'
import { Esempio as Lista } from './filtri/Lista'
import lista from './filtri/Lista.tsx?raw'
import { Esempio as Suggerimenti } from './filtri/Suggerimenti'
import suggerimenti from './filtri/Suggerimenti.tsx?raw'
import { Esempio as SolaLettura } from './filtri/SolaLettura'
import solaLettura from './filtri/SolaLettura.tsx?raw'
import { Esempio as Permanenti } from './filtri/Permanenti'
import permanenti from './filtri/Permanenti.tsx?raw'
import { Esempio as SiNo } from './filtri/SiNo'
import siNo from './filtri/SiNo.tsx?raw'
import './filters-page.css'

function sample(Example: typeof Base, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="filters-example">
      <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const filtersGuide: ComponentGuide = {
  description: 'Restringi un elenco e tieni in vista i criteri che hai scelto.',
  examples: [
    {
      id: 'base', title: 'Aggiungere un filtro',
      description: 'Scegli un criterio e poi un valore. Premi il filtro per modificarlo o la croce per rimuoverlo.',
      ...sample(Base, base),
    },
    {
      id: 'multipli', title: 'Più valori per criterio',
      description: 'Scegli Gusto e seleziona sia Agrumato sia Erbaceo. Torna ai filtri e aggiungi «Senza alcol» per trovare Alba.',
      ...sample(Multipli, multipli),
    },
    {
      id: 'lista', title: 'Filtrare la carta',
      description: 'Combina «Agrumato» e «Senza alcol» per trovare Alba.',
      ...sample(Lista, lista),
    },
    {
      id: 'suggerimenti', title: 'Suggerimenti',
      description: 'Il bordo tratteggiato indica una proposta. Premi «Gusto · Agrumato» per applicarla.',
      ...sample(Suggerimenti, suggerimenti),
    },
    {
      id: 'permanenti', title: 'Filtri permanenti',
      description: 'Formato richiede sempre una scelta. Per includere ogni gusto, seleziona «Tutti».',
      ...sample(Permanenti, permanenti),
    },
    {
      id: 'si-no', title: 'Sì o no',
      description: '«Senza alcol» si attiva subito. Premilo di nuovo per disattivarlo.',
      ...sample(SiNo, siNo),
    },
    {
      id: 'sola-lettura', title: 'Sola lettura',
      description: 'Il lucchetto indica che stai consultando la carta estiva. Puoi scegliere quali cocktail mostrare.',
      ...sample(SolaLettura, solaLettura),
    },
  ],
  practices: [
    { label: 'Criteri', text: <>Usa nomi brevi e una <code>key</code> stabile e univoca per filtro. Per le opzioni scegli valori distinti e non vuoti. Usa <code>boolean</code> quando basta un sì o un no.</> },
    { label: 'Più valori', text: <>Con <code>multiple: true</code> il criterio usa MultiSelect e restituisce un elenco di valori. Mostra gli elementi che corrispondono ad almeno uno dei valori e soddisfano anche gli altri criteri.</> },
    { label: 'Risultati', text: <>La pagina filtra l’elenco. Collega <code>value</code> e <code>onValueChange</code> alla stessa selezione e annuncia il conteggio. Se l’elenco è vuoto, indica come allargare la ricerca.</> },
    { label: 'Scelte iniziali', text: <>Usa <code>defaultValue</code> sulla barra per applicare criteri all’avvio. Con <code>suggestion</code> sul filtro lasci la decisione a chi consulta l’elenco.</> },
    { label: 'Vincoli', text: <>Usa <code>readOnly</code> per descrivere l’elenco di partenza e <code>persistent</code> per un criterio sempre modificabile. Con un valore iniziale sul criterio permanente, includilo anche nello stato della pagina.</> },
    { label: 'Tastiera', text: 'Apri con Invio o Spazio. Digita per cercare, usa le frecce verticali e conferma con Invio. Esc torna al livello precedente. Tab prosegue senza applicare la ricerca.' },
  ],
}
