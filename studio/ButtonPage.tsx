import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button, type ButtonSize } from '../src/components/Button'
import { NavigationLink } from '../src/components/NavigationLink'
import { RadioButton, RadioGroup } from '../src/components/RadioButton'
import { Cursor } from '../src/components/cursor/Cursor'
import { ComponentExample } from './ComponentExample'
import { ComponentsLink } from './ComponentsLink'
import { pixels } from './token-values'
import { loadingCode, snippet, statesCode } from './button-code'
import './button-page.css'

const variants = {
  primary: 'Primary', secondary: 'Secondary', outline: 'Outline', ghost: 'Ghost',
}
const sizes = { small: 'Small', medium: 'Medium', large: 'Large' }
const heights = { small: 'compact', medium: 'default', large: 'touch' }
const states = {
  default: 'Default', hover: 'Hover', active: 'Active', focus: 'Focus visible',
  disabled: 'Disabled', loading: 'Loading', confirmed: 'Confirmed',
}

const keys = <T extends string>(options: Record<T, string>) => Object.keys(options) as T[]
const sections = {
  dimensioni: 'Dimensioni', varianti: 'Varianti e dimensioni', icona: 'Solo icona',
  icone: 'Prefix e Suffix', rounded: 'Rounded', loading: 'Loading',
  larghezza: 'Larghezza completa', stati: 'Varianti e stati', guida: 'Quale controllo usare',
}
const indexLabels: Partial<typeof sections> = {
  varianti: 'Varianti', larghezza: 'Larghezza', stati: 'Stati', guida: 'Guida',
}
const sectionId = (name: keyof typeof sections) => 'componenti/button/' + name

type ExampleProps = Omit<ComponentProps<typeof ComponentExample>, 'title' | 'id'> & {
  name: Exclude<keyof typeof sections, 'guida'>
}

function ButtonExample({ name, children, ...props }: ExampleProps) {
  return (
    <ComponentExample {...props} title={sections[name]} id={sectionId(name)}>
      <Cursor enabled buttonStates>{children}</Cursor>
    </ComponentExample>
  )
}

function useExamples() {
  const [count, setCount] = useState(0)
  const [last, setLast] = useState('')
  const [confirmed, setConfirmed] = useState<string[]>([])
  const timers = useRef(new Map<string, number>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(timer => window.clearTimeout(timer))
  }, [])

  function example(name: string) {
    return {
      confirmed: confirmed.includes(name),
      onClick() {
        if (timers.current.has(name)) return
        setCount(n => n + 1)
        setLast(name)
        setConfirmed(names => [...names, name])
        timers.current.set(name, window.setTimeout(() => {
          timers.current.delete(name)
          setConfirmed(names => names.filter(item => item !== name))
        }, 900))
      },
    }
  }

  return { example, status: <output>{last && last + ' · '}Prove registrate · {count}</output> }
}

function Sizes() {
  const [result, setResult] = useState({ size: '', count: 0 })
  return (
    <ButtonExample name="dimensioni" description="Medium è la misura predefinita. Ogni misura include Disabled."
      code={snippet(keys(sizes).flatMap(size => [
        `<Button size="${size}">Continua</Button>`, `<Button size="${size}" disabled>Continua</Button>`,
      ]))}>
      <div className="button-sizes">
        {keys(sizes).map(size => (
          <div key={size}>
            <span>{sizes[size]} · <span className="button-base-height">{pixels('--dimensions-control-height-' + heights[size])}</span>
              <span className="button-touch-height">{pixels('--dimensions-control-height-touch')} su touch</span>
            </span>
            <Button size={size} onClick={() => setResult(r => ({ size: sizes[size], count: r.count + 1 }))}>Continua</Button>
          </div>
        ))}
        <div className="button-disabled-sizes">
          {keys(sizes).map(size => <Button key={size} size={size} disabled>Continua</Button>)}
        </div>
        <output className="button-result">{result.size} · Prove registrate · {result.count}</output>
      </div>
    </ButtonExample>
  )
}

function Types() {
  const { example, status } = useExamples()
  return (
    <ButtonExample name="varianti"
      code={snippet(keys(variants).flatMap(variant => keys(sizes).map(size =>
        `<Button variant="${variant}" size="${size}" suffixIcon={<ArrowRight />}>Continua</Button>`)))}>
      <div className="button-types">
        {keys(variants).map(variant => (
          <div key={variant} role="group" aria-label={variants[variant]}>
            <h3>{variants[variant]}</h3>
            {keys(sizes).map(size => (
              <div key={size}>
                <span>{sizes[size]}</span>
                <Button size={size} variant={variant} suffixIcon={<ArrowRight />}
                  aria-label={'Continua · ' + variants[variant] + ' ' + sizes[size]}
                  {...example(variants[variant] + ' · ' + sizes[size])}>Continua</Button>
              </div>
            ))}
          </div>
        ))}
        {status}
      </div>
    </ButtonExample>
  )
}

function States() {
  const [surface, setSurface] = useState<'light' | 'dark'>('light')
  const { example, status } = useExamples()
  return (
    <ButtonExample name="stati"
      description="Confronta Focus visible e Disabled. Premi Salva per provare Confirmed."
      actions={
        <RadioGroup label="Fondo di varianti e stati" orientation="horizontal" value={surface}
          onValueChange={value => setSurface(value === 'dark' ? 'dark' : 'light')}>
          <RadioButton label="Chiaro" value="light" />
          <RadioButton label="Scuro" value="dark" />
        </RadioGroup>
      }
      code={statesCode}>
      <div className="button-states" data-surface={surface}>
        {keys(variants).map(variant => (
          <section key={variant} aria-label={variants[variant]}>
            <h3>{variants[variant]}</h3>
            {keys(states).map(state => (
              <div key={state} className={surface === 'dark' ? 'dark-controls' : undefined}
                data-example={state === 'default' ? 'available' : state === 'disabled' ? 'disabled' : undefined}>
                <span>{states[state]}</span>
                {/* Static Active canvases sample the surface ink only on mount. */}
                <Button key={state === 'active' && (variant === 'outline' || variant === 'ghost') ? surface : state}
                  variant={variant} suffixIcon={state === 'confirmed' ? undefined : <ArrowRight />} data-sample={state}
                  disabled={state === 'disabled'} loading={state === 'loading'}
                  aria-label={(state === 'confirmed' ? 'Salva ' : 'Prova ') + variants[variant] + ' ' + states[state]}
                  {...example(variants[variant] + ' · ' + states[state])}>{state === 'confirmed' ? 'Salva' : 'Prova'}</Button>
              </div>
            ))}
          </section>
        ))}
        {status}
      </div>
    </ButtonExample>
  )
}

function Icons() {
  const { example, status } = useExamples()
  const shapes = ['Standard', 'Rounded'] as const
  return (
    <ButtonExample name="icona" description="Indica l’azione con aria-label."
      code={snippet(shapes.flatMap(shape => keys(sizes).map(size =>
        `<Button size="${size}"${shape === 'Rounded' ? ' rounded' : ''} icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />`)))}>
      <div className="example-row button-icons">
        {shapes.map(shape => (
          <div key={shape} role="group" aria-label={shape}>
            {keys(sizes).map(size => (
              <Button key={size} size={size} rounded={shape === 'Rounded'}
                icon={<ArrowRight />} iconPosition="only" aria-label="Continua"
                {...example(shape + ' · ' + sizes[size])} />
            ))}
          </div>
        ))}
        {status}
      </div>
    </ButtonExample>
  )
}

function PrefixSuffix() {
  const { example, status } = useExamples()
  return (
    <ButtonExample name="icone"
      code={snippet([
        '<Button prefixIcon={<ArrowLeft />}>Indietro</Button>',
        '<Button suffixIcon={<ArrowRight />}>Continua</Button>',
        '<Button prefixIcon={<ArrowLeft />} suffixIcon={<ArrowRight />}>Scambia</Button>',
      ])}>
      <div className="example-row button-prefix-suffix">
        <Button prefixIcon={<ArrowLeft />} {...example('Icona iniziale')}>Indietro</Button>
        <Button suffixIcon={<ArrowRight />} {...example('Icona finale')}>Continua</Button>
        <Button prefixIcon={<ArrowLeft />} suffixIcon={<ArrowRight />} {...example('Due icone')}>Scambia</Button>
        {status}
      </div>
    </ButtonExample>
  )
}

function Rounded() {
  const { example, status } = useExamples()
  return (
    <ButtonExample name="rounded"
      code={snippet(keys(sizes).map(size =>
        `<Button rounded variant="outline" size="${size}">Continua</Button>`))}>
      <div className="example-row button-rounded">
        {keys(sizes).map(size => (
          <Button key={size} rounded variant="outline" size={size} {...example(sizes[size])}>Continua</Button>
        ))}
        {status}
      </div>
    </ButtonExample>
  )
}

function Wide() {
  const { example, status } = useExamples()
  return (
    <ButtonExample name="larghezza"
      code={snippet([
        '<Button fullWidth icon={<ArrowRight />} iconPosition="end">Continua</Button>',
        '<Button fullWidth icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />',
      ])}>
      <div className="button-wide">
        <Button fullWidth icon={<ArrowRight />} iconPosition="end" {...example('Continua')}>Continua</Button>
        <Button fullWidth icon={<ArrowRight />} iconPosition="only" aria-label="Continua" {...example('Solo icona')} />
        {status}
      </div>
    </ButtonExample>
  )
}

function LoadingButton({ size, onComplete }: { size: ButtonSize, onComplete: () => void }) {
  const [busy, setBusy] = useState(false)
  const complete = useEffectEvent(onComplete)
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => {
      setBusy(false)
      complete()
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [busy])
  return <Button showLabelWhileLoading size={size} loading={busy} suffixIcon={<ArrowRight />}
    onClick={() => setBusy(true)}>Continua</Button>
}

function Loading() {
  const [completed, setCompleted] = useState(0)
  return (
    <ButtonExample name="loading" description="Premi un pulsante con la freccia per provare il caricamento." code={loadingCode}>
      <div className="example-row button-loading-text">
        {keys(sizes).map(size => (
          <Button key={size} showLabelWhileLoading variant="secondary" size={size} loading>Continua</Button>
        ))}
      </div>
      <div className="example-row button-load">
        {keys(sizes).map(size => <LoadingButton key={size} size={size} onComplete={() => setCompleted(n => n + 1)} />)}
        <output>Azioni completate · {completed}</output>
      </div>
    </ButtonExample>
  )
}

function ButtonReference() {
  return (
    <>
      <h2 id={sectionId('guida')} tabIndex={-1}>{sections.guida}</h2>
      <dl>
        <div><dt>Button</dt><dd>Esegue un’azione, come tornare indietro nella cronologia.</dd></div>
        <div><dt>NavigationLink</dt><dd>Porta a una pagina o sezione interna con un <code>href</code> reale.</dd></div>
        <div><dt>Link</dt><dd>Rimanda a un sito esterno, a un recapito o a un riferimento nel testo.</dd></div>
      </dl>
      <details>
        <summary>Proprietà</summary>
        <dl>
          <div><dt>Aspetto</dt><dd><code>variant</code> accetta <code>primary</code> (predefinita), <code>secondary</code>, <code>outline</code> o <code>ghost</code>. Usa <code>rounded</code> per la forma arrotondata o circolare.</dd></div>
          <div><dt>Dimensioni</dt><dd><code>size</code> accetta <code>small</code>, <code>medium</code> o <code>large</code>. Su touch il minimo è {pixels('--dimensions-control-height-touch')}. <code>fullWidth</code> occupa la larghezza disponibile.</dd></div>
          <div><dt>Contenuto</dt><dd><code>children</code> è il testo. <code>prefixIcon</code> e <code>suffixIcon</code> lo affiancano anche insieme. In alternativa usa <code>icon</code> con <code>iconPosition</code> impostata su <code>start</code> (predefinita), <code>end</code> o <code>only</code>. Con <code>only</code> ometti il testo e indica l’azione con <code>aria-label</code>.</dd></div>
          <div><dt>Azione</dt><dd><code>onClick</code> gestisce l’attivazione. Il valore predefinito di <code>type</code> è <code>button</code>. Nei moduli puoi usare <code>submit</code> o <code>reset</code>.</dd></div>
          <div><dt>Disponibilità</dt><dd><code>disabled</code> esclude il pulsante da Tab. <code>aria-disabled</code> conserva il focus e blocca l’azione.</dd></div>
          <div><dt>Loading</dt><dd><code>loading</code> mostra lo shaker e blocca altri invii. Per mantenere il testo, imposta <code>showLabelWhileLoading</code> anche a riposo.</dd></div>
          <div><dt>Confirmed</dt><dd><code>confirmed</code> mostra la spunta e blocca nuove attivazioni finché la proprietà resta attiva. Qui dura 900 ms.</dd></div>
        </dl>
      </details>
      <details>
        <summary>Buone pratiche</summary>
        <ul>
          <li>Usa un verbo. Scegli un solo Primary per gruppo, Secondary per l’alternativa, Outline per azioni equivalenti e Ghost per comandi secondari.</li>
          <li>Spiega perché un’azione è indisponibile. Mostra la spunta solo dopo un esito positivo.</li>
          <li>Evita controlli annidati. Verifica il focus con Tab e l’attivazione con Invio o Spazio. Con movimento ridotto la conferma resta visibile.</li>
        </ul>
      </details>
    </>
  )
}

export function ButtonPage() {
  const article = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    // The entrance belongs to navigation. Restoring motion should only
    // restart the live examples, even if the page opened in reduced mode.
    const page = article.current!
    const entrance = page.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'enter')
    if (entrance?.pending) entrance.startTime = performance.now()
    const finish = () => { if (page.isConnected) page.style.animationName = 'none' }
    if (entrance) void entrance.finished.then(finish, finish)
    else finish()
  }, [])

  return (
    <article className="components component-guide button-guide" ref={article}>
      <div className="button-page-title">
        <h1 id="titolo">Button</h1>
        <ComponentsLink />
      </div>
      <p className="lead">Esegue un’azione, come salvare una modifica o aprire un menu.</p>
      <nav aria-label="Sezioni di Button" className="button-index">
        {keys(sections).map(name => (
          <NavigationLink key={name} href={'#' + sectionId(name)}>{indexLabels[name] ?? sections[name]}</NavigationLink>
        ))}
      </nav>
      <Sizes />
      <NavigationLink className="button-size-reference" href="#fondamenti/dimensioni" scia="underlined">Dimensioni dei controlli nei Fondamenti</NavigationLink>
      <Types />
      <Icons />
      <PrefixSuffix />
      <Rounded />
      <Loading />
      <Wide />
      <States />
      <ButtonReference />
    </article>
  )
}
