import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../src/components/Button'
import { keys, shapes, sizes, variants } from './button-code'
import { useSurface } from './theme'
import './button-page.css'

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
    <div className="example-row button-sizes">
      {keys(sizes).map(size => (
        <Button key={size} size={size} aria-label={'Continua · ' + sizes[size]}
          onClick={() => setResult(r => ({ size: sizes[size], count: r.count + 1 }))}>Continua</Button>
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
      <div className="button-types" role="group" aria-label="Varianti">
        {keys(variants).map(variant => (
          <div key={variant} data-example="available">
            <Button variant={variant} suffixIcon={<ArrowRight />} aria-label={'Continua · ' + variants[variant]}
              {...example(variants[variant])}>Continua</Button>
          </div>
        ))}
      </div>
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
            <Button key={size} size={size} rounded={shape === 'Arrotondato'}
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
    <div className="button-prefix-suffix">
      <div role="group" aria-label="Prefisso">
        {keys(sizes).map(size => (
          <Button key={size} size={size} prefixIcon={<ArrowLeft />}
            {...example('Prefisso · ' + sizes[size])}>Indietro</Button>
        ))}
      </div>
      <div role="group" aria-label="Suffisso">
        {keys(sizes).map(size => (
          <Button key={size} size={size} suffixIcon={<ArrowRight />}
            {...example('Suffisso · ' + sizes[size])}>Continua</Button>
        ))}
      </div>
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
      {keys(variants).map(variant => (
        <div key={variant} data-example="disabled">
          <Button variant={variant} disabled aria-label={'Continua · ' + variants[variant]}>Continua</Button>
        </div>
      ))}
    </div>
  )
}

export function Loading() {
  return (
    <div className="button-loading">
      <div className="button-loading-text" role="group" aria-label="Con testo">
        {keys(sizes).map(size => (
          <Button key={size} showLabelWhileLoading variant="primary" size={size} loading>Continua</Button>
        ))}
      </div>
      <div className="button-loading-icon" role="group" aria-label="Solo icona">
        {keys(sizes).map(size => (
          <Button key={size} size={size} variant="primary" loading icon={<ArrowRight />} iconPosition="only"
            aria-label={'Continua · ' + sizes[size]} />
        ))}
      </div>
    </div>
  )
}
