export const variants = {
  primary: 'Primary', secondary: 'Secondary', outline: 'Outline', ghost: 'Ghost',
}
export const sizes = { small: 'Small', medium: 'Medium', large: 'Large' }
export const shapes = ['Standard', 'Rounded'] as const

export const keys = <T extends string>(options: Record<T, string>) => Object.keys(options) as T[]

const buttonImport = "import { Button } from './components/Button'"

export function snippet(lines: string[]) {
  const icons = ['ArrowLeft', 'ArrowRight'].filter(icon => lines.some(line => line.includes('<' + icon)))
  return [
    "import { useState } from 'react'",
    ...(icons.length ? ["import { " + icons.join(', ') + " } from 'lucide-react'"] : []),
    buttonImport, '',
    'export function Esempio() {',
    '  const [azioni, aggiorna] = useState(0)',
    '  const registra = () => aggiorna(n => n + 1)',
    '  return (',
    '    <>',
    ...lines.map(line => '      ' + (line.includes(' disabled') ? line : line.replace('<Button', '<Button onClick={registra}'))),
    '      <output>Azioni registrate · {azioni}</output>',
    '    </>',
    '  )',
    '}',
  ].join('\n')
}

export const loadingCode = `import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
${buttonImport}

function Caricamento({ size }: { size: 'small' | 'medium' | 'large' }) {
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setBusy(false), 2000)
    return () => window.clearTimeout(timer)
  }, [busy])

  return (
    <Button size={size} suffixIcon={<ArrowRight />} loading={busy}
      showLabelWhileLoading onClick={() => setBusy(true)}>
      Continua
    </Button>
  )
}

export function Esempio() {
  const sizes = ['small', 'medium', 'large'] as const
  return (
    <>
      {sizes.map(size => (
        <Button key={size} size={size} variant="secondary" loading showLabelWhileLoading>
          Continua
        </Button>
      ))}
      {sizes.map(size => <Caricamento key={size} size={size} />)}
    </>
  )
}`

export const statesCode = `import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
${buttonImport}
import type { ButtonVariant } from './components/Button'

function Azione({ variant }: { variant: ButtonVariant }) {
  const [total, setTotal] = useState(0)
  const [confirmed, setConfirmed] = useState(false)
  useEffect(() => {
    if (!confirmed) return
    const timer = window.setTimeout(() => setConfirmed(false), 900)
    return () => window.clearTimeout(timer)
  }, [confirmed])

  function registra() {
    setTotal(n => n + 1)
    setConfirmed(true)
  }

  return (
    <div>
      <Button variant={variant} suffixIcon={<ArrowRight />} onClick={registra}
        confirmed={confirmed}>Registra</Button>
      <Button variant={variant} disabled>Registra</Button>
      <Button variant={variant} loading>Registra</Button>
      <output>Azioni registrate · {total}</output>
    </div>
  )
}

export function Esempio() {
  const variants = ['primary', 'secondary', 'outline', 'ghost'] as const
  return <>{variants.map(variant => <Azione key={variant} variant={variant} />)}</>
}`
