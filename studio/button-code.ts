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
    ...lines.map(line => '      ' + line.replace('<Button', '<Button onClick={registra}')),
    '      <output>Azioni registrate · {azioni}</output>',
    '    </>',
    '  )',
    '}',
  ].join('\n')
}

export const disabledCode = `import { ArrowRight } from 'lucide-react'
${buttonImport}

export function Esempio() {
  const sizes = ['small', 'medium', 'large'] as const
  const variants = ['primary', 'secondary', 'outline', 'ghost'] as const
  return (
    <>
      {sizes.map(size => <Button key={size} size={size} disabled>Continua</Button>)}
      {variants.map(variant => (
        <Button key={variant} variant={variant} disabled suffixIcon={<ArrowRight />}>Continua</Button>
      ))}
    </>
  )
}`

export const loadingCode = `import { ArrowRight } from 'lucide-react'
${buttonImport}

export function Esempio() {
  const variants = ['primary', 'secondary', 'outline', 'ghost'] as const
  const sizes = ['small', 'medium', 'large'] as const
  return (
    <>
      {sizes.map(size => (
        <Button key={size} size={size} variant="secondary" loading showLabelWhileLoading>
          Continua
        </Button>
      ))}
      {variants.map(variant => (
        <Button key={variant} variant={variant} loading icon={<ArrowRight />}
          iconPosition="only" aria-label="Continua" />
      ))}
    </>
  )
}`

export const variantsCode = `import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
${buttonImport}
import type { ButtonSize, ButtonVariant } from './components/Button'

function Azione({ variant, size }: { variant: ButtonVariant, size: ButtonSize }) {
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
      <Button variant={variant} size={size} suffixIcon={<ArrowRight />}
        onClick={registra} confirmed={confirmed}>Continua</Button>
      <output>Azioni registrate · {total}</output>
    </div>
  )
}

export function Esempio() {
  const variants = ['primary', 'secondary', 'outline', 'ghost'] as const
  const sizes = ['small', 'medium', 'large'] as const
  return <>{variants.map(variant => (
    <div key={variant}>
      {sizes.map(size => <Azione key={size} variant={variant} size={size} />)}
    </div>
  ))}</>
}`
