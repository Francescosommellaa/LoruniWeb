import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Sizes } from './action-button/Sizes'
import sizesCode from './action-button/Sizes.tsx?raw'
import { Esempio as Variants } from './action-button/Variants'
import variantsCode from './action-button/Variants.tsx?raw'
import { Esempio as Copy } from './action-button/Copy'
import copyCode from './action-button/Copy.tsx?raw'
import { Esempio as Menu } from './action-button/Menu'
import menuCode from './action-button/Menu.tsx?raw'
import { Esempio as DotsMenu } from './action-button/DotsMenu'
import dotsMenuCode from './action-button/DotsMenu.tsx?raw'
import { Esempio as Close } from './action-button/Close'
import closeCode from './action-button/Close.tsx?raw'
import { Esempio as Password } from './action-button/Password'
import passwordCode from './action-button/Password.tsx?raw'
import { Esempio as Counter } from './action-button/Counter'
import counterCode from './action-button/Counter.tsx?raw'
import { Esempio as Search } from './action-button/Search'
import searchCode from './action-button/Search.tsx?raw'
import { Esempio as Calendar } from './action-button/Calendar'
import calendarCode from './action-button/Calendar.tsx?raw'
import { Esempio as Clock } from './action-button/Clock'
import clockCode from './action-button/Clock.tsx?raw'
import pickerCode from './action-button/useExamplePicker.ts?raw'
import { Esempio as Command } from './action-button/Command'
import commandCode from './action-button/Command.tsx?raw'
import { Esempio as Chevron } from './action-button/Chevron'
import chevronCode from './action-button/Chevron.tsx?raw'
import { Esempio as Scroll } from './action-button/Scroll'
import scrollCode from './action-button/Scroll.tsx?raw'
import { Esempio as BackToTop } from './action-button/BackToTop'
import backToTopCode from './action-button/BackToTop.tsx?raw'
import { Esempio as Loading } from './action-button/Loading'
import loadingCode from './action-button/Loading.tsx?raw'
import { Esempio as Disabled } from './action-button/Disabled'
import disabledCode from './action-button/Disabled.tsx?raw'
import './brace-page.css'
import './back-to-top-page.css'
import './action-button-page.css'

function sample(demo: ReactNode, source: string) {
  return {
    demo: <Cursor enabled buttonStates className="example-row action-demo">{demo}</Cursor>,
    code: source.replace("import { useExamplePicker } from './useExamplePicker'", pickerCode.trim())
      .replaceAll('../../src/components/', './components/').trim(),
  }
}

export const actionButtonGuide: ComponentGuide = {
  description: 'Usa Action Button quando basta un’icona per riconoscere il comando.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: 'Copia la sigla della taglia. Da sinistra trovi S, M e L.',
      ...sample(<Sizes />, sizesCode),
    },
    {
      id: 'varianti', title: 'Varianti',
      description: 'Copia il nome della variante. In ordine trovi Primary, Secondary, Outline e Ghost.',
      ...sample(<Variants />, variantsCode),
    },
    {
      id: 'copia', title: 'Copia',
      description: 'La spunta appare solo quando il testo è negli appunti.',
      ...sample(<Copy />, copyCode),
    },
    {
      id: 'menu', title: 'Menu',
      description: 'Apri la carta e scegli una sezione. Puoi richiuderla anche con Esc.',
      ...sample(<Menu />, menuCode),
    },
    {
      id: 'dots-menu', title: 'Dots Menu',
      description: 'Usa i tre puntini per salvare il cocktail o aggiungerlo alla selezione.',
      ...sample(<DotsMenu />, dotsMenuCode),
    },
    {
      id: 'chiudi', title: 'Chiudi e rimuovi',
      description: 'Rimuovi Luna dalla selezione. Puoi ripristinarla con un clic.',
      ...sample(<Close />, closeCode),
    },
    {
      id: 'password', title: 'Mostra password',
      description: 'Premi l’occhio per leggere la password di esempio. Premilo di nuovo per nasconderla.',
      ...sample(<Password />, passwordCode),
    },
    {
      id: 'contatore', title: 'Aumenta e diminuisci',
      description: 'Scegli da 1 a 8 bicchieri. Tieni premuto il più o il meno per cambiare il numero più velocemente.',
      ...sample(<Counter />, counterCode),
    },
    {
      id: 'cerca', title: 'Cerca',
      description: 'Apri la ricerca e scrivi «Alba». Premi Invio per scegliere il primo risultato.',
      ...sample(<StudioSurface.Consumer>{surface => <Search surface={surface} />}</StudioSurface.Consumer>, searchCode),
    },
    {
      id: 'calendario', title: 'Calendario',
      description: 'Scegli una data per la serata. Con Esc mantieni quella precedente.',
      ...sample(<StudioSurface.Consumer>{surface => <Calendar surface={surface} />}</StudioSurface.Consumer>, calendarCode),
    },
    {
      id: 'orologio', title: 'Orologio',
      description: 'Scegli l’ora, poi i minuti. Usa «Adesso» per impostare l’ora locale.',
      ...sample(<Clock />, clockCode),
    },
    {
      id: 'comando', title: 'Comando personalizzato',
      description: 'Duplica la ricetta di Luna. Ogni copia riceve un numero e lascia intatti gli appunti.',
      ...sample(<Command />, commandCode),
    },
    {
      id: 'chevron', title: 'Chevron',
      description: 'Apri e richiudi gli ingredienti di Luna.',
      ...sample(<Chevron />, chevronCode),
    },
    {
      id: 'scorrimento', title: 'Scorrimento orizzontale',
      description: 'Sfoglia i cocktail con le frecce o trascina la selezione con un dito.',
      ...sample(<Scroll />, scrollCode),
    },
    {
      id: 'back-to-top', title: 'BackToTop',
      description: 'Passa sulla linea o raggiungila con Tab. Premi la freccia per risalire nel riquadro. Su touch il cerchio è già visibile.',
      ...sample(<StudioSurface.Consumer>{surface => <BackToTop surface={surface} />}</StudioSurface.Consumer>, backToTopCode),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      ...sample(<Disabled />, disabledCode),
    },
    {
      id: 'attesa', title: 'In attesa',
      description: 'Lo shaker indica che il comando è in corso. Il pulsante mantiene il focus e ignora altre attivazioni.',
      ...sample(<Loading />, loadingCode),
    },
  ],
  practices: [
    { label: 'Nome', text: <>Assegna un <code>aria-label</code> che descriva l’azione e il suo oggetto. Se il simbolo è ambiguo, usa Button con testo.</> },
    { label: 'Forma', text: <>Come in Button, la variante predefinita è <code>secondary</code>. Scegli la taglia con <code>size</code>. Usa <code>rounded</code> per il profilo circolare. Su touch lascia almeno 48 px per lato.</> },
    { label: 'Copia', text: <>Mostra il testo anche fuori dal comando. Se la copia viene rifiutata, lascia che la persona possa selezionarlo. Usa <code>onCopyResult</code> per personalizzare il messaggio.</> },
    { label: 'Menu', text: <>Collega <code>aria-controls</code> al pannello e usa lo stesso valore per <code>expanded</code> e per la sua visibilità. Per le azioni secondarie passa a <code>dots</code> un elenco di comandi con nomi distinti.</> },
    { label: 'Chevron', text: <>Scegli <code>direction="right"</code> per ruotare verso il basso o <code>direction="down"</code> per ruotare verso l’alto. Entrambe le direzioni funzionano in ogni taglia. Se usi Collapse, il titolo include già il chevron.</> },
    { label: 'Direzione', text: <>Indica la zona da scorrere con <code>aria-controls</code>. Usa <code>page</code> e <code>onPageChange</code> per scorrere una pagina alla volta, <code>step</code> per i pixel o <code>onStep</code> per un gesto personalizzato. Per cambiare pagina usa NavigationLink.</> },
    { label: 'X', text: <>Usa <code>close</code> con <code>onClose</code> per chiudere un avviso e <code>remove</code> con <code>onRemove</code> per togliere un elemento. Indica cosa chiudi o rimuovi nel nome accessibile e restituisci il focus a un comando disponibile.</> },
    { label: 'Password', text: <>Usa <code>visible</code> per il tipo del campo e per l’occhio. Il nome del comando segue la visibilità. Con <code>Input</code> di tipo <code>password</code> il pulsante è già incluso.</> },
    { label: 'Quantità', text: <>Usa <code>increment</code> e <code>decrement</code> per passare +1 o −1 a <code>onStep</code>. Ai limiti disattiva solo il verso che li supererebbe. Con <code>repeatOnHold</code> puoi tenere premuto il pulsante o la barra spaziatrice. In Number Input i comandi sono già inclusi.</> },
    { label: 'Pannelli', text: <>Usa <code>dialog</code> con <code>icon</code> e <code>aria-controls</code>. All’apertura porta il focus nel pannello. Dopo una scelta o con Esc riportalo al pulsante.</> },
    { label: 'Comando', text: <>Con <code>command</code> scegli l’icona e passa la funzione a <code>onAction</code>. Annuncia l’esito quando l’azione si conclude.</> },
    { label: 'Tastiera', text: 'Tab raggiunge i comandi disponibili. Invio e Spazio li attivano. Nel menu a tre puntini usa le frecce per spostarti ed Esc per tornare al pulsante.' },
  ],
}
