import type { ComponentGuide } from './component-guide'
import { fieldExample } from './FieldExample'
import { Esempio as Superficie } from './file-upload/Superficie'
import superficie from './file-upload/Superficie.tsx?raw'
import { Esempio as Deposito } from './file-upload/Deposito'
import deposito from './file-upload/Deposito.tsx?raw'
import { Esempio as Raccolta } from './file-upload/Raccolta'
import raccolta from './file-upload/Raccolta.tsx?raw'
import { Esempio as Disabilitato } from './file-upload/Disabilitato'
import disabilitato from './file-upload/Disabilitato.tsx?raw'
import { Esempio as Validazione } from './file-upload/Validazione'
import validazione from './file-upload/Validazione.tsx?raw'

export const fileUploadGuide: ComponentGuide = {
  description: 'Usa File Upload per selezionare immagini dal dispositivo. La simulazione non salva e non invia file.',
  examples: [
    { id: 'superficie', title: 'Superficie',
      description: 'Premi Controlla prima di scegliere una foto. Aggiungi due immagini e rimuovine una per liberare un posto.',
      ...fieldExample(Superficie, superficie) },
    { id: 'deposito', title: 'Deposito',
      description: 'Trascina le immagini nell’area oppure usa il pulsante per sceglierle con la tastiera.',
      ...fieldExample(Deposito, deposito) },
    { id: 'raccolta', title: 'Raccolta',
      description: 'Prova il trasferimento e la verifica sui campioni. Puoi annullare un’operazione in corso.',
      ...fieldExample(Raccolta, raccolta) },
    { id: 'disabled', title: 'Campi disabilitati',
      description: 'I pulsanti e le aree di rilascio sono bloccati in tutte e tre le modalità.',
      ...fieldExample(Disabilitato, disabilitato, 'disabled') },
    { id: 'validazione', title: 'Validazione',
      description: 'Puoi rimuovere il PDF rifiutato e ripristinare il campione. Il documento non si può aprire né caricare di nuovo.',
      ...fieldExample(Validazione, validazione) },
  ],
  practices: [
    { label: 'Scelta del campo', text: 'Usa Superficie per una lista breve, Deposito per un’area di rilascio più ampia e Raccolta per una griglia.' },
    { label: 'Etichetta', text: 'Descrivi i formati e i limiti prima della scelta. Offri sempre un’alternativa al trascinamento.' },
    { label: 'Disponibilità', text: <>Al limite di <code>maxFiles</code> blocca le nuove scelte e lascia disponibile la rimozione. Con <code>disabled</code> blocca tutto il campo.</> },
    { label: 'Simulazione', text: 'Le immagini locali restano nello stato Selezionato. Solo i campioni possono mostrare avanzamento e anteprima. I controlli locali sul formato non certificano la sicurezza del file.' },
  ],
}
