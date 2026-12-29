import type { ReactNode } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { pixels } from './token-values'
import { disabledCode, keys, loadingCode, shapes, sizes, snippet, variantsCode } from './button-code'
import { Disabled, Icons, Loading, PrefixSuffix, Rounded, Sizes, Types, Wide } from './ButtonDemos'

const preview = (demo: ReactNode) => <Cursor enabled buttonStates>{demo}</Cursor>

export const buttonGuide: ComponentGuide = {
  description: 'Esegue un’azione, come salvare una modifica o aprire un menu.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      demo: preview(<Sizes />),
      code: snippet(keys(sizes).map(size => `<Button size="${size}" aria-label="Continua · ${sizes[size]}">Continua</Button>`)),
    },
    {
      id: 'varianti', title: 'Varianti',
      demo: preview(<Types />),
      description: 'Premi un pulsante per provare la conferma. Usa Tab per vedere il focus.',
      code: variantsCode,
    },
    {
      id: 'icona', title: 'Solo icona',
      description: 'Indica l’azione con aria-label.',
      demo: preview(<Icons />),
      code: snippet(shapes.flatMap(shape => keys(sizes).map(size =>
        `<Button size="${size}"${shape === 'Arrotondato' ? ' rounded' : ''} icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />`))),
    },
    {
      id: 'icone', title: 'Prefisso e suffisso',
      demo: preview(<PrefixSuffix />),
      code: snippet([
        ...keys(sizes).map(size => `<Button size="${size}" prefixIcon={<ArrowLeft />}>Indietro</Button>`),
        ...keys(sizes).map(size => `<Button size="${size}" suffixIcon={<ArrowRight />}>Continua</Button>`),
      ]),
    },
    {
      id: 'rounded', title: 'Angoli arrotondati',
      demo: preview(<Rounded />),
      code: snippet(keys(sizes).map(size =>
        `<Button rounded variant="outline" size="${size}">Continua</Button>`)),
    },
    {
      id: 'disabled', title: 'Disabilitato',
      demo: preview(<Disabled />),
      code: disabledCode,
    },
    {
      id: 'loading', title: 'Caricamento',
      demo: preview(<Loading />),
      code: loadingCode,
    },
    {
      id: 'larghezza', title: 'Larghezza completa',
      demo: preview(<Wide />),
      code: snippet([
        '<Button fullWidth icon={<ArrowRight />} iconPosition="end">Continua</Button>',
        '<Button fullWidth icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />',
      ]),
    },
  ],
  practices: [
    { label: 'Gerarchia', text: <>Usa un verbo. Riserva <code>primary</code> (valore predefinito di <code>variant</code>) a un’azione per gruppo. Scegli <code>secondary</code> per l’alternativa, <code>outline</code> per azioni equivalenti e <code>ghost</code> per comandi secondari.</> },
    { label: 'Forma e misura', text: <>Usa <code>rounded</code> per la forma arrotondata o circolare. Con <code>size</code> scegli <code>small</code> ({pixels('--dimensions-control-height-compact')}), <code>medium</code> ({pixels('--dimensions-control-height-default')}, predefinita) o <code>large</code> ({pixels('--dimensions-control-height-touch')}). Su touch il minimo è {pixels('--dimensions-control-height-touch')}. Con <code>fullWidth</code> occupi tutta la larghezza.</> },
    { label: 'Icone', text: <>Affianca il testo (<code>children</code>) con <code>prefixIcon</code> e <code>suffixIcon</code>, anche insieme. In alternativa usa <code>icon</code> con <code>iconPosition</code> su <code>start</code> (predefinita), <code>end</code> o <code>only</code>. Con <code>only</code> sostituisci il testo con un nome in <code>aria-label</code>.</> },
    { label: 'Attivazione', text: <>Gestisci l’azione con <code>onClick</code>. Il valore predefinito di <code>type</code> è <code>button</code>. Nei moduli puoi usare <code>submit</code> o <code>reset</code>.</> },
    { label: 'Tastiera', text: 'Evita controlli annidati. Verifica il focus con Tab e l’attivazione con Invio o Spazio.' },
    { label: 'Disponibilità', text: <>Spiega perché l’azione è bloccata. Con <code>disabled</code> Tab salta il pulsante. Con <code>aria-disabled</code> il focus resta sul comando.</> },
    { label: 'Caricamento', text: <><code>loading</code> mostra lo shaker e blocca altri invii. Per mantenere il testo imposta <code>showLabelWhileLoading</code> anche a riposo.</> },
    { label: 'Conferma', text: <>Attiva <code>confirmed</code> solo dopo un esito positivo. La spunta blocca altre attivazioni finché è visibile (qui 900 ms) e resta statica con movimento ridotto.</> },
  ],
}
