import type { ReactNode } from 'react'
import { NavigationLink } from '../src/components/NavigationLink'
import { Cursor } from '../src/components/cursor/Cursor'
import type { ComponentGuide } from './component-guide'
import { pixels } from './token-values'
import { keys, loadingCode, shapes, sizes, snippet, statesCode, variants } from './button-code'
import { Icons, Loading, PrefixSuffix, Rounded, Sizes, States, Types, Wide } from './ButtonDemos'

const preview = (demo: ReactNode) => <Cursor enabled buttonStates>{demo}</Cursor>

export const buttonGuide: ComponentGuide = {
  description: 'Esegue un’azione, come salvare una modifica o aprire un menu.',
  examples: [
    {
      id: 'dimensioni', title: 'Dimensioni',
      description: <>Medium è la misura predefinita. Confronta ogni taglia con Disabled.{' '}
        <NavigationLink className="button-size-reference" href="#fondamenti/dimensioni" scia="underlined">Dimensioni dei controlli nei Fondamenti</NavigationLink>
      </>,
      demo: preview(<Sizes />),
      code: snippet(keys(sizes).flatMap(size => [
        `<Button size="${size}">Continua</Button>`, `<Button size="${size}" disabled>Continua</Button>`,
      ])),
    },
    {
      id: 'varianti', title: 'Varianti e dimensioni',
      demo: preview(<Types />),
      code: snippet(keys(variants).flatMap(variant => keys(sizes).map(size =>
        `<Button variant="${variant}" size="${size}" suffixIcon={<ArrowRight />}>Continua</Button>`))),
    },
    {
      id: 'icona', title: 'Solo icona',
      description: 'Indica l’azione con aria-label.',
      demo: preview(<Icons />),
      code: snippet(shapes.flatMap(shape => keys(sizes).map(size =>
        `<Button size="${size}"${shape === 'Rounded' ? ' rounded' : ''} icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />`))),
    },
    {
      id: 'icone', title: 'Prefix e Suffix',
      demo: preview(<PrefixSuffix />),
      code: snippet([
        '<Button prefixIcon={<ArrowLeft />}>Indietro</Button>',
        '<Button suffixIcon={<ArrowRight />}>Continua</Button>',
        '<Button prefixIcon={<ArrowLeft />} suffixIcon={<ArrowRight />}>Scambia</Button>',
      ]),
    },
    {
      id: 'rounded', title: 'Rounded',
      demo: preview(<Rounded />),
      code: snippet(keys(sizes).map(size =>
        `<Button rounded variant="outline" size="${size}">Continua</Button>`)),
    },
    {
      id: 'loading', title: 'Loading',
      description: 'Premi un pulsante con la freccia per provare il caricamento.',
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
    {
      id: 'stati', title: 'Varianti e stati',
      description: 'Confronta Focus visible e Disabled. Premi Salva per provare Confirmed.',
      demo: preview(<States />),
      code: statesCode,
    },
  ],
  practices: [
    { label: 'Gerarchia', text: <>Usa un verbo. Riserva <code>primary</code> (valore predefinito di <code>variant</code>) a un’azione per gruppo. Scegli <code>secondary</code> per l’alternativa, <code>outline</code> per azioni equivalenti e <code>ghost</code> per comandi secondari.</> },
    { label: 'Forma e misura', text: <>Usa <code>rounded</code> per la forma arrotondata o circolare. Con <code>size</code> scegli <code>small</code>, <code>medium</code> o <code>large</code>. Su touch il minimo è {pixels('--dimensions-control-height-touch')}. Con <code>fullWidth</code> occupi tutta la larghezza.</> },
    { label: 'Icone', text: <>Affianca il testo (<code>children</code>) con <code>prefixIcon</code> e <code>suffixIcon</code>, anche insieme. In alternativa usa <code>icon</code> con <code>iconPosition</code> su <code>start</code> (predefinita), <code>end</code> o <code>only</code>. Con <code>only</code> sostituisci il testo con un nome in <code>aria-label</code>.</> },
    { label: 'Attivazione', text: <>Gestisci l’azione con <code>onClick</code>. Il valore predefinito di <code>type</code> è <code>button</code>. Nei moduli puoi usare <code>submit</code> o <code>reset</code>.</> },
    { label: 'Tastiera', text: 'Evita controlli annidati. Verifica il focus con Tab e l’attivazione con Invio o Spazio.' },
    { label: 'Disponibilità', text: <>Spiega perché l’azione è bloccata. Con <code>disabled</code> Tab salta il pulsante. Con <code>aria-disabled</code> il focus resta sul comando.</> },
    { label: 'Caricamento', text: <><code>loading</code> mostra lo shaker e blocca altri invii. Per mantenere il testo imposta <code>showLabelWhileLoading</code> anche a riposo.</> },
    { label: 'Conferma', text: <>Attiva <code>confirmed</code> solo dopo un esito positivo. La spunta blocca altre attivazioni finché è visibile (qui 900 ms) e resta statica con movimento ridotto.</> },
  ],
  comparison: {
    title: 'Quale controllo usare',
    items: [
      { label: 'Button', text: 'Esegue un comando, anche per tornare indietro nella cronologia.' },
      { label: 'NavigationLink', text: <>Porta a una pagina o sezione interna con un <code>href</code> reale.</> },
      { label: 'Link', text: 'Rimanda a un sito esterno, a un recapito o a un riferimento nel testo.' },
    ],
  },
}
