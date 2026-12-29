import { Feedback, type FeedbackProps } from '../src/components/Feedback'
import { Cursor } from '../src/components/cursor/Cursor'
import { createLoruniIcon } from '../src/icons'
import message from '../src/icons/actions/message-circle-circle-color.svg?no-inline'
import type { ComponentGuide } from './component-guide'
import { StudioSurface } from './theme'

const Message = createLoruniIcon(message)
const topics = [
  { value: 'content', label: 'Contenuti' },
  { value: 'navigation', label: 'Navigazione' },
  { value: 'accessibility', label: 'Accessibilità' },
]
const metadata = { page: 'carta', section: 'analcolici' }

type SampleProps = Omit<FeedbackProps, 'onSubmit' | 'surface'>

function sample(props: SampleProps) {
  const icon = props.prefixIcon || props.suffixIcon
  const imports = icon ? `
import { createLoruniIcon } from './icons'
import message from './icons/actions/message-circle-circle-color.svg?no-inline'

const Message = createLoruniIcon(message)` : ''
  const attributes = [
    props.inline && 'inline',
    props.prompt && `prompt="${props.prompt}"`,
    props.topics && 'topics={topics}',
    props.metadata && 'metadata={metadata}',
    props.prefixIcon && 'prefixIcon={<Message />}',
    props.suffixIcon && 'suffixIcon={<Message />}',
  ].filter(Boolean).join(' ')
  return {
    demo: <Cursor enabled buttonStates className="example-row">
      <StudioSurface.Consumer>{surface =>
        <Feedback {...props} surface={surface} onSubmit={() => {}} />
      }</StudioSurface.Consumer>
    </Cursor>,
    code: `import { Feedback, type FeedbackValue } from './components/Feedback'${imports}${
      props.topics ? '\n\nconst topics = ' + JSON.stringify(props.topics, null, 2) : ''
    }${props.metadata ? '\n\nconst metadata = ' + JSON.stringify(props.metadata, null, 2) : ''}

type Props = {
  onSubmit: (value: FeedbackValue) => void | Promise<void>
  surface?: 'light' | 'dark'
}

export function Esempio({ onSubmit, surface }: Props) {
  return <Feedback ${attributes ? attributes + ' ' : ''}surface={surface} onSubmit={onSubmit} />
}`,
  }
}

export const feedbackGuide: ComponentGuide = {
  description: 'Chiedi un commento e un giudizio al termine di un’esperienza.',
  examples: [
    {
      id: 'base', title: 'Base',
      description: 'Apri il pannello e scrivi un commento. In tutte le demo l’invio è simulato e il testo non viene salvato.',
      ...sample({}),
    },
    {
      id: 'in-linea', title: 'In linea',
      description: 'Lascia la domanda in vista alla fine di una guida.',
      ...sample({ inline: true, prompt: 'Questa guida ti è stata utile?' }),
    },
    {
      id: 'select', title: 'Con Select',
      description: 'Scegli l’argomento prima di inviare il commento.',
      ...sample({ topics }),
    },
    {
      id: 'metadati', title: 'Con metadati',
      description: 'Il commento riguarda la sezione Analcolici della carta. Il codice mostra come associare queste informazioni senza chiederle a chi scrive.',
      ...sample({ metadata }),
    },
    { id: 'prefisso', title: 'Con prefisso', ...sample({ prefixIcon: <Message /> }) },
    { id: 'suffisso', title: 'Con suffisso', ...sample({ suffixIcon: <Message /> }) },
  ],
  practices: [
    { label: 'Quando usarlo', text: 'Chiedi un parere dopo un’attività conclusa. Per le richieste di assistenza indica un canale dedicato.' },
    { label: 'Formato', text: <>Usa il pannello quando c’è spazio accanto al pulsante. Su schermi stretti preferisci <code>inline</code>. Personalizza la domanda con <code>prompt</code>.</> },
    { label: 'Contenuto', text: <>Il commento è obbligatorio e il giudizio è facoltativo. Aggiungi <code>topics</code> solo quando serve una categoria. Limita <code>metadata</code> al contesto della pagina ed escludi dati personali.</> },
    { label: 'Tastiera', text: 'Usa Tab per passare tra i campi e le frecce per cambiare giudizio. Esc chiude prima l’elenco aperto e poi il pannello. La bozza resta disponibile fino all’invio.' },
    { label: 'Invio', text: <>Gestisci i valori con <code>onSubmit</code>. Se l’operazione è asincrona, restituisci la promessa. In caso di errore il testo resta disponibile per un nuovo tentativo.</> },
  ],
}
