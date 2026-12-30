import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Dimensioni } from './number-input/Dimensioni'
import dimensioni from './number-input/Dimensioni.tsx?raw'
import { Esempio as Contatore } from './number-input/Contatore'
import contatore from './number-input/Contatore.tsx?raw'
import { Esempio as Affissi } from './number-input/Affissi'
import affissi from './number-input/Affissi.tsx?raw'
import { NumberInputSample } from './NumberInputPage'
import disabilitato from './NumberInputPage.tsx?raw'
import { Esempio as Valute } from './number-input/Valute'
import valute from './number-input/Valute.tsx?raw'
import { Esempio as Percentuali } from './number-input/Percentuali'
import percentuali from './number-input/Percentuali.tsx?raw'
import { Esempio as Arrotondati } from './number-input/Arrotondati'
import arrotondati from './number-input/Arrotondati.tsx?raw'
import { Esempio as Validazione } from './number-input/Validazione'
import validazione from './number-input/Validazione.tsx?raw'
import { Esempio as SolaLettura } from './number-input/SolaLettura'
import solaLettura from './number-input/SolaLettura.tsx?raw'
import { Esempio as Ricetta } from './number-input/Ricetta'
import ricetta from './number-input/Ricetta.tsx?raw'
import { Esempio as Magazzino } from './number-input/Magazzino'
import magazzino from './number-input/Magazzino.tsx?raw'
import './number-input-page.css'

function sample(Example: typeof Dimensioni, source: string) {
  return {
    demo: <Cursor enabled>
      <StudioSurface.Consumer>{surface => Example === NumberInputSample
        ? <div className="disabled-comparison">
            <div className="disabled-pair" data-surface={surface}>
              <div data-example="disabled"><Example surface={surface} /></div>
            </div>
          </div>
        : <div className="example-row" data-surface={surface}><Example surface={surface} /></div>}
      </StudioSurface.Consumer>
    </Cursor>,
    code: source.replaceAll(/(?:\.\.\/)+src\/components\//g, './components/').trim(),
  }
}

export const numberInputGuide: ComponentGuide = {
  description: 'Usa Number Input per scrivere una quantità precisa o modificarla un passo alla volta.',
  examples: [
    { id: 'dimensioni', title: 'Dimensioni',
      description: 'In Superficie i comandi sono a destra. Small, Medium e Large misurano 32, 40 e 48 px in altezza. Su touch tutte e tre le misure arrivano a 48 px.',
      ...sample(Dimensioni, dimensioni) },
    { id: 'contatore', title: 'Contatore',
      description: 'Ai limiti si blocca solo il pulsante che li supererebbe. Cancella un numero e premi Invio per vedere l’errore e ritrovare il valore precedente.',
      ...sample(Contatore, contatore) },
    { id: 'affissi', title: 'Prefisso e suffisso',
      description: 'Cancella il numero del tavolo per rivedere il suggerimento. Il numero è facoltativo. Il prefisso e le unità di misura restano visibili.',
      ...sample(Affissi, affissi) },
    { id: 'valute', title: 'Valute',
      description: 'Scrivi 12,50 in euro o 12.50 in dollari. Esci dal campo per vedere il simbolo della valuta e il formato locale.',
      ...sample(Valute, valute) },
    { id: 'percentuali', title: 'Percentuali',
      description: 'Per una gradazione del 12,5% scrivi 12,5. Lo sconto cambia di cinque punti alla volta, ma puoi anche scrivere 12.',
      ...sample(Percentuali, percentuali) },
    { id: 'arrotondati', title: 'Campi arrotondati',
      description: 'Confronta le unità di misura con e senza divisore. I comandi mantengono la stessa area di pressione.',
      ...sample(Arrotondati, arrotondati) },
    { id: 'ricetta', title: 'Dosi per una ricetta',
      description: 'Scegli da 1 a 12 dosi. Le quantità degli ingredienti si aggiornano a ogni passo o quando confermi il numero scritto.',
      ...sample(Ricetta, ricetta) },
    { id: 'magazzino', title: 'Verifica di magazzino',
      description: 'Il prezzo cambia di 10 centesimi a ogni passo. Prova a scrivere 1,25 e premi Invio. Premi «Verifica» per controllare i dati sul dispositivo o «Ripristina» per tornare ai valori iniziali.',
      ...sample(Magazzino, magazzino) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'La dose e le porzioni restano visibili. Tab salta sia i campi sia i comandi.',
      ...sample(NumberInputSample, disabilitato) },
    { id: 'validazione', title: 'Validazione',
      description: 'Correggi le porzioni e premi Invio. Nel peso prova 1,255 e premi Tab. Torna nel campo e premi Esc per recuperare l’ultimo valore confermato.',
      ...sample(Validazione, validazione) },
    { id: 'sola-lettura', title: 'Sola lettura',
      description: 'Seleziona e copia il valore. Puoi mostrare i comandi bloccati oppure lasciare tutto lo spazio al numero.',
      ...sample(SolaLettura, solaLettura) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Scegli Superficie per valori precisi e Contatore per variazioni frequenti. Usa Input per codici, telefoni e numeri con zeri iniziali.' },
    { label: 'Unità di misura', text: <>Usa <code>prefix</code> e <code>suffix</code> per testi brevi e fissi. Per valute e percentuali scegli <code>format</code> e <code>locale</code>. Evita di aggiungere due volte lo stesso simbolo.</> },
    { label: 'Limiti e precisione', text: <><code>min</code> e <code>max</code> includono gli estremi. <code>step</code> regola i pulsanti e le frecce verticali. <code>precision</code> limita i decimali anche quando incolli. Il campo conserva gli errori senza arrotondare.</> },
    { label: 'Conferma', text: <>Usa <code>defaultValue</code> per il valore iniziale o abbina <code>value</code> a <code>onValueChange</code>. Per aggiornare un calcolo usa <code>onValueCommit</code>. Invio o l’uscita dal campo confermano un numero valido. Esc annulla la modifica.</> },
    { label: 'Campo vuoto', text: <>Usa <code>placeholder</code> per suggerire un esempio e <code>required</code> per rendere il numero obbligatorio. Se lo cancelli e confermi, il campo segnala l’errore e recupera l’ultimo numero confermato. Se manca, resta il suggerimento. Puoi modificare il numero ripristinato o confermarlo di nuovo.</> },
    { label: 'Modulo', text: <>Usa <code>form</code> per collegare un modulo esterno e <code>name</code> per inviare il numero confermato con punto decimale e senza unità. Un campo facoltativo vuoto vale <code>null</code> e si invia come stringa vuota.</> },
    { label: 'Accessibilità', text: <>Assegna un nome con <code>label</code>. Spiega i vincoli con <code>description</code> e come correggere il valore con <code>errorMessage</code>. Con <code>readOnly</code> il dato resta copiabile e partecipa al modulo. Con <code>disabled</code> è escluso anche da Tab.</> },
  ],
}
