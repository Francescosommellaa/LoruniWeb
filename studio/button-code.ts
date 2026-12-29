export const variants = {
  primary: 'Principale', secondary: 'Secondario', outline: 'Con bordo', ghost: 'Senza sfondo',
}
export const sizes = { small: 'Piccolo', medium: 'Medio', large: 'Grande' }
export const shapes = ['Standard', 'Arrotondato'] as const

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

export const disabledCode = `${buttonImport}

export function Esempio() {
  return (
    <>
${keys(variants).map(variant =>
  `      <Button variant="${variant}" disabled aria-label="Continua · ${variants[variant]}">Continua</Button>`).join('\n')}
    </>
  )
}`

export const loadingCode = `import { ArrowRight } from 'lucide-react'
${buttonImport}

export function Esempio() {
  const sizes = ['small', 'medium', 'large'] as const
  return (
    <>
      {sizes.map(size => (
        <Button key={size} size={size} variant="primary" loading showLabelWhileLoading>
          Continua
        </Button>
      ))}
      {sizes.map(size => (
        <Button key={size} size={size} variant="primary" loading icon={<ArrowRight />}
          iconPosition="only" aria-label="Continua" />
      ))}
    </>
  )
}`

export const variantsCode = `import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
${buttonImport}
import type { ButtonVariant } from './components/Button'

function Azione({ variant, nome }: { variant: ButtonVariant, nome: string }) {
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
      <Button variant={variant} suffixIcon={<ArrowRight />} aria-label={'Continua · ' + nome}
        onClick={registra} confirmed={confirmed}>Continua</Button>
      <output>Azioni registrate · {total}</output>
    </div>
  )
}

export function Esempio() {
  return (
    <>
${keys(variants).map(variant =>
  `      <Azione variant="${variant}" nome="${variants[variant]}" />`).join('\n')}
    </>
  )
}`
