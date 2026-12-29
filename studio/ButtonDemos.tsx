import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../src/components/Button'
import { keys, shapes, sizes, variants } from './button-code'
import { useSurface } from './theme'
import { pixels } from './token-values'
import './button-page.css'

const heights = { small: 'compact', medium: 'default', large: 'touch' }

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

export function Sizes() {
  const [result, setResult] = useState({ size: '', count: 0 })
  return (
    <div className="button-sizes">
      {keys(sizes).map(size => (
        <div key={size}>
          <span>{sizes[size]} · <span className="button-base-height">{pixels('--dimensions-control-height-' + heights[size])}</span>
            <span className="button-touch-height">{pixels('--dimensions-control-height-touch')} su touch</span>
          </span>
          <Button size={size} onClick={() => setResult(r => ({ size: sizes[size], count: r.count + 1 }))}>Continua</Button>
        </div>
      ))}
      <output className="button-result">{result.size} · Prove registrate · {result.count}</output>
    </div>
  )
}

export function Types() {
  const { example, status } = useExamples()
  const surface = useSurface()
  return (
    <div className="button-variants" data-surface={surface}>
      {keys(variants).map(variant => (
        <div key={variant} role="group" aria-label={variants[variant]}>
          <div className="button-types">
            <h3>{variants[variant]}</h3>
            {keys(sizes).map(size => (
              <div key={size} data-example={size === 'medium' ? 'available' : undefined}>
                <span>{sizes[size]}</span>
                <Button size={size} variant={variant} suffixIcon={<ArrowRight />}
                  aria-label={'Continua · ' + variants[variant] + ' ' + sizes[size]}
                  {...example(variants[variant] + ' · ' + sizes[size])}>Continua</Button>
              </div>
            ))}
          </div>
        </div>
      ))}
      {status}
    </div>
  )
}

export function Icons() {
  const { example, status } = useExamples()
  return (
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
  )
}

export function PrefixSuffix() {
  const { example, status } = useExamples()
  return (
    <div className="example-row button-prefix-suffix">
      <Button prefixIcon={<ArrowLeft />} {...example('Icona iniziale')}>Indietro</Button>
      <Button suffixIcon={<ArrowRight />} {...example('Icona finale')}>Continua</Button>
      {status}
    </div>
  )
}

export function Rounded() {
  const { example, status } = useExamples()
  return (
    <div className="example-row button-rounded">
      {keys(sizes).map(size => (
        <Button key={size} rounded variant="outline" size={size} {...example(sizes[size])}>Continua</Button>
      ))}
      {status}
    </div>
  )
}

export function Wide() {
  const { example, status } = useExamples()
  return (
    <div className="button-wide">
      <Button fullWidth icon={<ArrowRight />} iconPosition="end" {...example('Continua')}>Continua</Button>
      <Button fullWidth icon={<ArrowRight />} iconPosition="only" aria-label="Continua" {...example('Solo icona')} />
      {status}
    </div>
  )
}

export function Disabled() {
  const surface = useSurface()
  return (
    <div className="button-disabled" data-surface={surface}>
      <div className="button-disabled-sizes">
        {keys(sizes).map(size => (
          <div key={size}>
            <span>{sizes[size]}</span>
            <Button size={size} disabled>Continua</Button>
          </div>
        ))}
      </div>
      <div className="button-disabled-variants">
        {keys(variants).map(variant => (
          <div key={variant} data-example="disabled">
            <span>{variants[variant]}</span>
            <Button variant={variant} disabled suffixIcon={<ArrowRight />}>Continua</Button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Loading() {
  return (
    <div className="button-loading">
      <div>
        <h3>Con testo</h3>
        <div className="button-loading-text">
          {keys(sizes).map(size => (
            <Button key={size} showLabelWhileLoading variant="secondary" size={size} loading>Continua</Button>
          ))}
        </div>
      </div>
      <div>
        <h3>Solo icona</h3>
        <div className="button-loading-icon">
          {keys(variants).map(variant => (
            <Button key={variant} variant={variant} loading icon={<ArrowRight />} iconPosition="only"
              aria-label={'Continua · ' + variants[variant]} />
          ))}
        </div>
      </div>
    </div>
  )
}
