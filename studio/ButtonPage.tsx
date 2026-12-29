import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, RotateCcw } from 'lucide-react'
import { Button, type ButtonSize, type ButtonVariant } from '../src/components/Button'
import { NavigationLink } from '../src/components/NavigationLink'
import { Cursor } from '../src/components/cursor/Cursor'
import { ComponentsLink } from './ComponentsLink'
import { pixels } from './token-values'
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
const icons = { none: 'Nessuna', start: 'Iniziale', end: 'Finale', only: 'Solo icona' }
const widths = { auto: 'Automatica', full: 'Completa' }
const surfaces = { light: 'Chiaro', dark: 'Scuro' }

type State = keyof typeof states
type Surface = keyof typeof surfaces
const keys = <T extends string>(options: Record<T, string>) => Object.keys(options) as T[]

function Choice<T extends string>({ label, options, value, change }: {
  label: string, options: Record<T, string>, value: T, change: (key: T) => void
}) {
  const id = useId()
  return (
    <div className="button-choice">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={event => change(event.target.value as T)}>
        {keys(options).map(key => <option key={key} value={key}>{options[key]}</option>)}
      </select>
      <ChevronDown aria-hidden="true" />
    </div>
  )
}

function stateProps(state: State) {
  return { 'data-sample': state, disabled: state === 'disabled', loading: state === 'loading' }
}

function useActivations() {
  const [count, setCount] = useState(0)
  const [last, setLast] = useState('')
  const [confirmed, setConfirmed] = useState<string[]>([])
  const timers = useRef(new Map<string, number>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(timer => window.clearTimeout(timer))
  }, [])

  function dismiss() {
    timers.current.forEach(timer => window.clearTimeout(timer))
    timers.current.clear()
    setConfirmed([])
  }

  function example(name: string, feedback: 'count' | 'confirm') {
    return {
      confirmed: confirmed.includes(name),
      onClick() {
        if (timers.current.has(name)) return
        setCount(n => n + 1)
        setLast(name)
        if (feedback === 'count') return
        setConfirmed(names => [...names, name])
        timers.current.set(name, window.setTimeout(() => {
          timers.current.delete(name)
          setConfirmed(names => names.filter(item => item !== name))
        }, 900))
      },
    }
  }

  return { count, last, example, dismiss, resetCount: () => setCount(0) }
}

function SurfaceChoice({ label, surface, change }: {
  label: string, surface: Surface, change: (key: Surface) => void
}) {
  const group = useId()
  return (
    <div role="radiogroup" aria-label={label}>
      {keys(surfaces).map(key => (
        <label key={key}>
          <input type="radio" name={group} value={key} checked={surface === key}
            onChange={() => change(key)} />
          {surfaces[key]}
        </label>
      ))}
    </div>
  )
}

function Playground() {
  const [surface, setSurface] = useState<Surface>('light')
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('medium')
  const [state, setState] = useState<State>('default')
  const [icon, setIcon] = useState<keyof typeof icons>('end')
  const [width, setWidth] = useState<keyof typeof widths>('auto')
  const { count, example, dismiss, resetCount } = useActivations()

  function reset() {
    setSurface('light')
    setVariant('primary')
    setSize('medium')
    setState('default')
    setIcon('end')
    setWidth('auto')
    dismiss()
    resetCount()
  }

  return (
    <section className="button-lab" aria-label="Configuratore">
      <div className={'button-preview' + (surface === 'dark' ? ' dark-controls' : '')} data-surface={surface}>
        <div className="button-preview-header">
          <h2>Anteprima</h2>
          <SurfaceChoice label="Fondo dell’anteprima" surface={surface} change={setSurface} />
        </div>
        {/* A new configuration must not inherit the previous palette or an unfinished gesture. */}
        <Button
          key={[variant, size, state, icon, width].join('/')}
          variant={variant} size={size} fullWidth={width === 'full'}
          {...stateProps(state)}
          {...(icon === 'only'
            ? { iconPosition: icon, icon: <ArrowRight />, 'aria-label': 'Continua' }
            : { children: 'Continua', iconPosition: icon === 'none' ? undefined : icon,
                icon: icon === 'none' ? undefined : <ArrowRight /> })}
          {...example('Continua', 'confirm')}
        />
        <output>Passaggi completati · {count}</output>
      </div>
      <div className="button-settings" onChangeCapture={dismiss}>
        <div>
          <h2>Configurazione</h2>
          <Button size="small" variant="ghost" icon={<RotateCcw />} onClick={reset}>Ripristina</Button>
        </div>
        <Choice label="Variante" options={variants} value={variant} change={setVariant} />
        <Choice label="Dimensione" options={sizes} value={size} change={setSize} />
        <Choice label="Stato" options={states} value={state} change={setState} />
        <Choice label="Icona" options={icons} value={icon} change={setIcon} />
        <Choice label="Larghezza" options={widths} value={width} change={setWidth} />
      </div>
    </section>
  )
}

function Comparison() {
  const [surface, setSurface] = useState<Surface>('light')
  const { count, last, example } = useActivations()

  return (
    <>
      <h2>Dimensioni</h2>
      <div className="button-sizes">
        {keys(sizes).map(size => (
          <div key={size}>
            <Button size={size} icon={<ArrowRight />} iconPosition="end" {...example(sizes[size], 'count')}>Continua</Button>
            <span>{sizes[size]} · <span className="button-base-height">{pixels('--dimensions-control-height-' + heights[size])}</span>
              <span className="button-touch-height">{pixels('--dimensions-control-height-touch')} su touch</span>
            </span>
          </div>
        ))}
      </div>
      <NavigationLink className="button-size-reference" href="#fondamenti/dimensioni" scia="underlined">Dimensioni dei controlli nei Fondamenti</NavigationLink>
      <div className="button-preview-header button-matrix-header">
        <h2 id="button-states-title">Varianti e stati</h2>
        <SurfaceChoice label="Fondo di varianti e stati" surface={surface} change={setSurface} />
      </div>
      <p>Confronta Default, Hover, Active, Focus visible e Disabled anche a riposo. Loading mostra lo shaker.</p>
      <output className="button-result">{last ? last + ' · Prove registrate ' + count : 'Prove registrate · 0'}</output>
      <Cursor enabled className="button-states" data-surface={surface} role="group" aria-labelledby="button-states-title">
        {keys(variants).map(variant => (
          <section key={variant} aria-label={variants[variant]}>
            <h3>{variants[variant]}</h3>
            {keys(states).map(state => (
              <div key={state} className={surface === 'dark' ? 'dark-controls' : undefined}
                data-example={state === 'default' ? 'available' : state === 'disabled' ? 'disabled' : undefined}>
                <span>{states[state]}</span>
                {/* Static Active canvases sample the surface ink only on mount. */}
                <Button key={state === 'active' && (variant === 'outline' || variant === 'ghost') ? surface : state}
                  variant={variant} icon={<ArrowRight />} iconPosition="end" {...stateProps(state)}
                  aria-label={'Prova ' + variants[variant] + ' ' + states[state]}
                  {...example(variants[variant] + ' · ' + states[state], 'confirm')}>Prova</Button>
              </div>
            ))}
          </section>
        ))}
      </Cursor>
    </>
  )
}

function ButtonReference() {
  return (
    <>
      <h2>Quale controllo usare</h2>
      <p><strong>Button</strong> esegue un comando. Usa <strong>NavigationLink</strong> per spostarti nello Studio e <strong>Link</strong> per un riferimento nel testo o una destinazione esterna.</p>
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
          <div><dt>Aspetto</dt><dd><code>variant</code> accetta <code>primary</code> (predefinita), <code>secondary</code>, <code>outline</code> o <code>ghost</code>. Il fondo appartiene all’anteprima.</dd></div>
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
      <ComponentsLink />
      <h1 id="titolo">Button</h1>
      <Playground />
      <Comparison />
      <ButtonReference />
    </article>
  )
}
