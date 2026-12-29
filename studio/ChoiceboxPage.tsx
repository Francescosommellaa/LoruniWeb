import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'
import { Esempio as Singola } from './choicebox/Singola'
import singola from './choicebox/Singola.tsx?raw'
import { Esempio as Multipla } from './choicebox/Multipla'
import multipla from './choicebox/Multipla.tsx?raw'
import { Esempio as Opzione } from './choicebox/Opzione'
import opzione from './choicebox/Opzione.tsx?raw'
import { Esempio as Gruppo } from './choicebox/Gruppo'
import gruppo from './choicebox/Gruppo.tsx?raw'

function sample(Example: typeof Singola, source: string) {
  return {
    demo: <Cursor enabled buttonStates>
      <div className="example-row">
        <StudioSurface.Consumer>{surface => <Example surface={surface} />}</StudioSurface.Consumer>
      </div>
    </Cursor>,
    code: source.replaceAll('../../src/components/', './components/').trim(),
  }
}

export const choiceboxGuide: ComponentGuide = {
  description: 'Confronta poche opzioni quando una breve descrizione aiuta a scegliere. Puoi premere in qualsiasi punto della scheda.',
  examples: [
    { id: 'singola', title: 'Scelta singola', ...sample(Singola, singola) },
    { id: 'multipla', title: 'Scelta multipla',
      description: 'Combina le note che preferisci. Premi di nuovo una scheda per toglierla.',
      ...sample(Multipla, multipla) },
    { id: 'opzione', title: 'Opzione disabilitata',
      description: 'Nella carta di esempio mancano i cocktail speziati. Puoi ancora scegliere agrumi ed erbe.',
      ...sample(Opzione, opzione) },
    { id: 'gruppo', title: 'Gruppo disabilitato',
      description: 'Attiva «Modifica il profilo», cambia la scelta e disattivalo. Il profilo scelto resta visibile.',
      ...sample(Gruppo, gruppo) },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Se basta il nome, usa Radio Button o Checkbox. Per un elenco lungo scegli Select o Combobox.' },
    { label: 'Testi', text: 'Dai un nome al gruppo. Per ogni opzione scrivi un titolo breve e descrivi ciò che la distingue. Lascia link e pulsanti fuori dalle schede.' },
    { label: 'Selezione', text: <>Usa valori univoci e stabili. Per una sola scelta passa una stringa. Con <code>multiple</code> passa un elenco, anche vuoto. Imposta <code>defaultValue</code> all’avvio oppure abbina <code>value</code> a <code>onValueChange</code>.</> },
    { label: 'Disponibilità', text: <>Applica <code>disabled</code> al gruppo o alla singola opzione. Spiega il motivo vicino alle scelte, così si legge anche su touch.</> },
    { label: 'Tastiera', text: 'Con Tab raggiungi la scelta attuale e con le frecce cambi profilo. Nella scelta multipla passa da una scheda all’altra con Tab e usa Spazio per selezionarla o deselezionarla.' },
  ],
}
