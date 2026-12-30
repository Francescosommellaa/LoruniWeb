import { useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../../src/components/Button'
import { EmptyState } from '../../src/components/EmptyState'
import { IconCircle } from '../../src/components/IconCircle'
import { Link } from '../../src/components/Link'
import { createLoruniIcon } from '../../src/icons'
import segnalibro from '../../src/icons/actions/bookmark-outline-color.svg?no-inline'

const Segnalibro = createLoruniIcon(segnalibro)

export function Esempio() {
  const [salvato, salva] = useState<boolean>()
  const comando = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (salvato !== undefined) comando.current?.focus({ preventScroll: true })
  }, [salvato])

  if (salvato) return (
    <div className="preferito">
      <h3>Luna</h3>
      <p>Gin, bergamotto e rosmarino</p>
      <Button ref={comando} variant="outline" onClick={() => salva(false)}>Rimuovi Luna</Button>
    </div>
  )

  return (
    <EmptyState heading="h3" icon={<IconCircle icon={Segnalibro} size="large" />}
      title="Nessun cocktail salvato"
      description="Salva un cocktail della carta per ritrovarlo tra i preferiti.">
      <Button ref={comando} onClick={() => salva(true)}>Salva Luna</Button>
      <Link href="https://example.invalid/preferiti" underlined>Guida ai preferiti</Link>
    </EmptyState>
  )
}
