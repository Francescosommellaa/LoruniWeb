// Browser-only reference. This entry is never imported by Studio.
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { Cursor } from '../src/components/cursor/Cursor'
import { Button, type ButtonSize } from '../src/components/Button'

const variants = ['primary', 'secondary', 'outline', 'ghost'] as const
const states = ['default', 'hover', 'active', 'focus', 'disabled', 'loading', 'confirmed'] as const

const sizes = ['small', 'medium', 'large'] as const

function LoadingButton({ size, iconOnly, onComplete }: { size: ButtonSize, iconOnly: boolean, onComplete: () => void }) {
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
  if (iconOnly) {
    return <Button size={size} icon={<ArrowRight />} iconPosition="only" aria-label="Continua"
      loading={busy} onClick={() => setBusy(true)} />
  }
  return <Button showLabelWhileLoading size={size} loading={busy} suffixIcon={<ArrowRight />}
    onClick={() => setBusy(true)}>Continua</Button>
}

function LoadingGroup({ iconOnly }: { iconOnly: boolean }) {
  const [completed, setCompleted] = useState(0)
  return (
    <Cursor enabled buttonStates className={iconOnly ? 'button-load-icon' : 'button-load'}>
      {sizes.map(size => (
        <LoadingButton key={size} size={size} iconOnly={iconOnly} onComplete={() => setCompleted(n => n + 1)} />
      ))}
      <output>Azioni completate · {completed}</output>
    </Cursor>
  )
}

export function ButtonReference() {
  return <>
    {variants.map(variant => (
      <section key={variant} className="example-row">
        {states.map(state => (
          <Button key={state} variant={variant} data-sample={state} disabled={state === 'disabled'}
            loading={state === 'loading'} confirmed={state === 'confirmed'}
            suffixIcon={state === 'confirmed' ? undefined : <ArrowRight />}>
            {state === 'confirmed' ? 'Salva' : 'Prova'}
          </Button>
        ))}
      </section>
    ))}
    <Button prefixIcon={<ArrowLeft />} suffixIcon={<ArrowRight />}>Scambia</Button>
    <div className="example-row">
      {variants.map(variant => (
        <div key={variant} data-example="available">
          <Button variant={variant} suffixIcon={<ArrowRight />}>Continua</Button>
        </div>
      ))}
    </div>
    <div className="example-row">
      {variants.map(variant => (
        <div key={variant} data-example="disabled">
          <Button variant={variant} disabled suffixIcon={<ArrowRight />}>Continua</Button>
        </div>
      ))}
    </div>
    {variants.map(variant => (
      <div key={variant} className="example-row variant-sizes">
        {sizes.map(size => (
          <Button key={size} size={size} variant={variant} suffixIcon={<ArrowRight />}>Continua</Button>
        ))}
      </div>
    ))}
    <div className="example-row button-disabled-sizes">
      {sizes.map(size => <Button key={size} size={size} disabled>Continua</Button>)}
    </div>
    <Cursor enabled buttonStates className="example-row loading-variants">
      {variants.map(variant => (
        <Button key={variant} variant={variant} loading icon={<ArrowRight />} iconPosition="only" aria-label="Continua" />
      ))}
    </Cursor>
    <LoadingGroup iconOnly={false} />
    <LoadingGroup iconOnly />
  </>
}

createRoot(document.getElementById('root')!).render(<ButtonReference />)
