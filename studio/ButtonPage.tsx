import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type ComponentProps } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button, type ButtonSize } from '../src/components/Button'
import { NavigationLink } from '../src/components/NavigationLink'
import { RadioButton, RadioGroup } from '../src/components/RadioButton'
import { Cursor } from '../src/components/cursor/Cursor'
import { ComponentExample } from './ComponentExample'
import { ComponentsLink } from './ComponentsLink'
import { pixels } from './token-values'
import roundedCss from './button-examples/rounded.css?raw'
import prefixSuffixCss from './button-examples/prefix-suffix.css?raw'
import loadingLabelCss from './button-examples/loading-label.css?raw'
import './button-page.css'

const variants = {
  primary: 'Primary', secondary: 'Secondary', outline: 'Outline', ghost: 'Ghost',
}
const sizes = { small: 'Small', medium: 'Medium', large: 'Large' }
const heights = { small: 'compact', medium: 'default', large: 'touch' }
const states = {
  default: 'Default', hover: 'Hover', active: 'Active', focus: 'Focus visible',
  disabled: 'Disabled', loading: 'Loading',
}

const keys = <T extends string>(options: Record<T, string>) => Object.keys(options) as T[]
const snippet = (lines: string[]) => ['<>', ...lines.map(line => '  ' + line), '</>'].join('\n')

function ButtonExample({ children, ...props }: ComponentProps<typeof ComponentExample>) {
  return (
    <ComponentExample {...props}>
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
    <ButtonExample title="Dimensioni" description="Medium è la dimensione predefinita."
      code={snippet(keys(sizes).map(size => `<Button size="${size}">Continua</Button>`))}>
      <div className="button-sizes">
        {keys(sizes).map(size => (
          <div key={size}>
            <Button size={size} onClick={() => setResult(r => ({ size: sizes[size], count: r.count + 1 }))}>Continua</Button>
            <span>{sizes[size]} · <span className="button-base-height">{pixels('--dimensions-control-height-' + heights[size])}</span>
              <span className="button-touch-height">{pixels('--dimensions-control-height-touch')} su touch</span>
            </span>
          </div>
        ))}
        <output className="button-result">{result.size} · Prove registrate · {result.count}</output>
      </div>
    </ButtonExample>
  )
}

function Types() {
  const { example, status } = useExamples()
  return (
    <ButtonExample title="Varianti e dimensioni"
      code={snippet(keys(sizes).flatMap(size => keys(variants).map(variant =>
        `<Button variant="${variant}" size="${size}" icon={<ArrowRight />} iconPosition="end">Continua</Button>`)))}>
      <div className="button-types">
        {keys(sizes).map(size => (
          <div key={size} role="group" aria-label={sizes[size]}>
            <span className="button-type-size" aria-hidden="true">{sizes[size]}</span>
            {keys(variants).map(variant => (
              <Button key={variant} variant={variant} size={size} icon={<ArrowRight />} iconPosition="end"
                aria-label={'Continua · ' + variants[variant] + ' ' + sizes[size]}
                {...example(variants[variant] + ' · ' + sizes[size])}>Continua</Button>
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
    <ButtonExample title="Varianti e stati"
      description="Confronta Focus visible e Disabled sui due fondi."
      actions={
        <RadioGroup label="Fondo di varianti e stati" orientation="horizontal" value={surface}
          onValueChange={value => setSurface(value === 'dark' ? 'dark' : 'light')}>
          <RadioButton label="Chiaro" value="light" />
          <RadioButton label="Scuro" value="dark" />
        </RadioGroup>
      }
      code={snippet(keys(variants).flatMap(variant => ['', ' disabled', ' loading'].map(state =>
        `<Button variant="${variant}"${state} icon={<ArrowRight />} iconPosition="end">Prova</Button>`)))}>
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
                  variant={variant} icon={<ArrowRight />} iconPosition="end" data-sample={state}
                  disabled={state === 'disabled'} loading={state === 'loading'}
                  aria-label={'Prova ' + variants[variant] + ' ' + states[state]}
                  {...example(variants[variant] + ' · ' + states[state])}>Prova</Button>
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
    <ButtonExample title="Solo icona" description="Indica l’azione con aria-label."
      css={roundedCss}
      code={snippet(shapes.flatMap(shape => keys(sizes).map(size =>
        `<Button size="${size}"${shape === 'Rounded' ? ' className="rounded"' : ''} icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />`)))}>
      <div className="example-row button-icons">
        {shapes.map(shape => (
          <div key={shape} role="group" aria-label={shape}>
            {keys(sizes).map(size => (
              <Button key={size} size={size} className={shape === 'Rounded' ? 'rounded' : undefined}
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
    <ButtonExample title="Prefix and suffix" css={prefixSuffixCss}
      code={snippet([
        '<Button icon={<ArrowLeft />}>Indietro</Button>',
        '<Button icon={<ArrowRight />} iconPosition="end">Continua</Button>',
        '<Button className="prefix-suffix" icon={<><ArrowLeft /><ArrowRight /></>}>Scambia</Button>',
      ])}>
      <div className="example-row button-prefix-suffix">
        <Button icon={<ArrowLeft />} {...example('Icona iniziale')}>Indietro</Button>
        <Button icon={<ArrowRight />} iconPosition="end" {...example('Icona finale')}>Continua</Button>
        <Button className="prefix-suffix" icon={<><ArrowLeft /><ArrowRight /></>} {...example('Due icone')}>Scambia</Button>
        {status}
      </div>
    </ButtonExample>
  )
}

function Rounded() {
  const { example, status } = useExamples()
  return (
    <ButtonExample title="Rounded" css={roundedCss}
      code={snippet(keys(sizes).map(size =>
        `<Button className="rounded" variant="outline" size="${size}">Continua</Button>`))}>
      <div className="example-row button-rounded">
        {keys(sizes).map(size => (
          <Button key={size} className="rounded" variant="outline" size={size} {...example(sizes[size])}>Continua</Button>
        ))}
        {status}
      </div>
    </ButtonExample>
  )
}

function Wide() {
  const { example, status } = useExamples()
  return (
    <ButtonExample title="Larghezza completa"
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
  return <Button className="loading-label" size={size} loading={busy} icon={<ArrowRight />}
    iconPosition="end" onClick={() => setBusy(true)}>Continua</Button>
}

function Loading() {
  const [completed, setCompleted] = useState(0)
  return (
    <ButtonExample title="Loading" description="Premi un pulsante con la freccia per provare il caricamento." css={loadingLabelCss}
      code={snippet(keys(sizes).map(size =>
        `<Button className="loading-label" variant="secondary" size="${size}" loading>Continua</Button>`))}>
      <div className="example-row button-loading-text">
        {keys(sizes).map(size => (
          <Button key={size} className="loading-label" variant="secondary" size={size} loading>Continua</Button>
        ))}
      </div>
      <div className="example-row button-load">
        {keys(sizes).map(size => <LoadingButton key={size} size={size} onComplete={() => setCompleted(n => n + 1)} />)}
        <output>Azioni completate · {completed}</output>
      </div>
    </ButtonExample>
  )
}

function DisabledExamples() {
  return (
    <>
      <ButtonExample title="Disabled"
        code={snippet(keys(sizes).map(size => `<Button size="${size}" disabled>Continua</Button>`))}>
        <div className="example-row button-disabled-sizes">
          {keys(sizes).map(size => <Button key={size} size={size} disabled>Continua</Button>)}
        </div>
      </ButtonExample>
      <ButtonExample title="Disabled variants"
        code={snippet(keys(variants).map(variant =>
          `<Button variant="${variant}" disabled>${variants[variant]}</Button>`))}>
        <div className="example-row button-disabled-variants">
          {keys(variants).map(variant => (
            <Button key={variant} variant={variant} disabled>{variants[variant]}</Button>
          ))}
        </div>
      </ButtonExample>
    </>
  )
}

function ButtonReference() {
  return (
    <>
      <h2>Quale controllo usare</h2>
      <p>Usa <strong>NavigationLink</strong> per spostarti nello Studio e <strong>Link</strong> per un riferimento nel testo o una destinazione esterna.</p>
      <details>
        <summary>Scelta della variante</summary>
        <dl>
          <div><dt>Primary</dt><dd>L’azione principale, una sola per gruppo.</dd></div>
          <div><dt>Secondary</dt><dd>Un’alternativa all’azione principale, come «Indietro».</dd></div>
          <div><dt>Outline</dt><dd>Il bordo distingue dal fondo più comandi di pari importanza.</dd></div>
          <div><dt>Ghost</dt><dd>Per comandi ripetuti in una barra degli strumenti.</dd></div>
        </dl>
      </details>
      <details>
        <summary>Proprietà di Button</summary>
        <dl>
          <div><dt>Contenuto</dt><dd>Usa un verbo per <code>children</code>. Affianca un’icona decorativa con <code>icon</code> e <code>iconPosition</code> (<code>start</code> di default o <code>end</code>). Con <code>only</code> ometti il testo e indica l’azione con <code>aria-label</code>, per esempio «Foto successiva».</dd></div>
          <div><dt>Aspetto</dt><dd><code>variant</code> accetta <code>primary</code> (predefinita), <code>secondary</code>, <code>outline</code> o <code>ghost</code>. Il fondo appartiene al contenitore.</dd></div>
          <div><dt>Misure</dt><dd><code>size</code> associa <code>small</code>, <code>medium</code> (predefinita) e <code>large</code> a Compact, Default e Touch ({keys(sizes).map(size => pixels('--dimensions-control-height-' + heights[size])).join(', ')}). Su touch tutte le taglie partono da {pixels('--dimensions-control-height-touch')}.</dd></div>
          <div><dt>Larghezza</dt><dd>Automatica tra più comandi e quadrata per la sola icona. Attiva <code>fullWidth</code> per un comando isolato in una colonna stretta.</dd></div>
          <div><dt>Azione</dt><dd>Il pulsante nativo usa <code>type="button"</code> e accetta <code>onClick</code>. In un modulo puoi scegliere <code>submit</code> o <code>reset</code>. Non annidare controlli, neppure nell’icona.</dd></div>
          <div><dt>Disponibilità</dt><dd><code>disabled</code> esclude il comando da Tab. Spiegane il motivo. Con <code>aria-disabled</code> il pulsante resta raggiungibile ma ignora l’attivazione.</dd></div>
          <div><dt>Caricamento</dt><dd><code>loading</code> mostra lo shaker e blocca altri invii, conservando nome, dimensioni e focus.</dd></div>
          <div><dt>Conferma</dt><dd>Attiva <code>confirmed</code> solo dopo un esito positivo. La spunta blocca nuove attivazioni finché il chiamante la rimuove. Qui dura 900 ms. Per aprire un menu basta il risultato visibile.</dd></div>
        </dl>
      </details>
      <details>
        <summary>Interazione e navigazione</summary>
        <p>Usa Tab per dare il focus e Invio o Spazio per attivare il pulsante. Al passaggio l’onda parte dal centro e il comando resta fermo. Con movimento ridotto restano il colore e la conferma statica.</p>
        <p>Active dura quanto la pressione. Solo Button ha Loading e Confirmed. Anche tornare indietro nella cronologia è un comando.</p>
        <p>Per le destinazioni usa un <code>href</code> reale. Link offre <code>inline</code> e <code>underlined</code>, con Visited gestito dal browser. NavigationLink offre <code>surface</code>, <code>size</code> e <code>fullWidth</code>. Current identifica la posizione in un menu o indice, anche dopo la pressione.</p>
        <p>In Disabled entrambi conservano il nome e perdono la destinazione. Mantieni i ruoli nativi e le ancore dedicate al marchio e al salto al contenuto.</p>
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
      <Sizes />
      <NavigationLink className="button-size-reference" href="#fondamenti/dimensioni" scia="underlined">Dimensioni dei controlli nei Fondamenti</NavigationLink>
      <Types />
      <Icons />
      <PrefixSuffix />
      <Rounded />
      <Loading />
      <DisabledExamples />
      <Wide />
      <States />
      <ButtonReference />
    </article>
  )
}
