import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, RotateCcw } from 'lucide-react'
import { Button, type ButtonSize, type ButtonVariant } from '../src/components/Button'
import { NavigationLink } from '../src/components/NavigationLink'
import { ControlChoice } from './ControlChoice'
import { DisabledComparison } from './DisabledComparison'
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
const usage = {
  primary: 'Dai risalto all’azione principale. Usala una sola volta per gruppo.',
  secondary: 'Offri un’alternativa accanto all’azione principale, come «Indietro».',
  outline: 'Distingui un comando dal fondo quando più azioni hanno lo stesso peso.',
  ghost: 'Riduci il peso visivo dei comandi ripetuti, per esempio in una barra degli strumenti.',
}

type State = keyof typeof states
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

function Playground() {
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('medium')
  const [state, setState] = useState<State>('default')
  const [icon, setIcon] = useState<keyof typeof icons>('end')
  const [width, setWidth] = useState<keyof typeof widths>('auto')
  const { count, example, dismiss, resetCount } = useActivations()

  function reset() {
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
      <div className="button-preview">
        <h2>Anteprima</h2>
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
          <h2>Proprietà</h2>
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
  const { count, last, example } = useActivations()

  return (
    <>
      <h2>Dimensioni</h2>
      <p>Su schermi touch l’altezza minima è di {pixels('--dimensions-control-height-touch')} per tutte le taglie.</p>
      <div className="button-sizes">
        {keys(sizes).map(size => (
          <div key={size}>
            <Button size={size} icon={<ArrowRight />} iconPosition="end" {...example(sizes[size], 'count')}>Continua</Button>
            <span>{sizes[size]} · {pixels('--dimensions-control-height-' + heights[size])}</span>
          </div>
        ))}
      </div>
      <NavigationLink className="button-size-reference" href="#fondamenti/dimensioni" scia="underlined">Dimensioni dei controlli nei Fondamenti</NavigationLink>
      <h2>Varianti e stati</h2>
      <p>Hover, pressione e focus sono mostrati anche a riposo. Prova i pulsanti con il puntatore oppure usa Tab e poi Invio o Spazio.</p>
      <output className="button-result">{last ? last + ' · Prove registrate ' + count : 'Nessun esempio attivato'}</output>
      <div className="button-states">
        {keys(variants).map(variant => (
          <section key={variant} aria-label={variants[variant]}>
            <h3>{variants[variant]}</h3>
            {keys(states).map(state => (
              <div key={state}>
                <span>{states[state]}</span>
                <Button variant={variant} {...stateProps(state)}
                  aria-label={'Prova ' + variants[variant] + ' ' + states[state]}
                  {...example(variants[variant] + ' · ' + states[state], 'confirm')}>Prova</Button>
              </div>
            ))}
          </section>
        ))}
      </div>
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
    <article className="components component-guide" ref={article}>
      <ComponentsLink />
      <h1 id="titolo">Button</h1>
      <p className="lead">Passa sul pulsante, tieni premuto e rilascia. Con la tastiera usa la barra spaziatrice.</p>
      <Playground />
      <Comparison />
      <DisabledComparison>
        {({ disabled }) => keys(variants).map(variant =>
          <Button key={variant} variant={variant} disabled={disabled} icon={<ArrowRight />} iconPosition="end">
            {variants[variant]}
          </Button>)}
      </DisabledComparison>
      <h2>Quando usarli</h2>
      <dl>
        {keys(variants).map(key => <div key={key}><dt>{variants[key]}</dt><dd>{usage[key]}</dd></div>)}
      </dl>
      <h2>Testo e interazione</h2>
      <ul>
        <li>Il pulsante resta fermo al passaggio. L’onda si espande dal centro.</li>
        <li>Inizia con un verbo che descrive il risultato. Per la sola icona assegna un nome accessibile, come «Foto successiva».</li>
        <li>Usa la larghezza automatica tra più comandi e quella completa per un’azione isolata in una colonna stretta.</li>
        <li>Mostra la spunta solo dopo un esito confermato, per esempio un salvataggio riuscito. Per aprire un menu basta il risultato visibile.</li>
        <li>Finché la spunta è visibile, il pulsante ignora altri clic, tocchi e invii da tastiera. In questa anteprima torna disponibile dopo 900 ms.</li>
        <li>Spiega perché un’azione è disabilitata. Durante il caricamento il pulsante mostra uno shaker e blocca un secondo invio.</li>
      </ul>
      <ControlChoice />
    </article>
  )
}
