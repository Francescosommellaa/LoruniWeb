import { useState } from 'react'
import { Avatar } from '../../src/components/Avatar'
import { Button } from '../../src/components/Button'

export function Esempio({ foto }: { foto: string }) {
  const [visibile, mostra] = useState(true)
  const nome = 'Elena Mori'

  return (
    <>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--dimensions-spacing-12)' }}>
        <Avatar name={nome} src={visibile ? foto : undefined} decorative />
        <span className="type-ui-label-l">{nome}</span>
      </span>
      <Button size="small" variant="outline" style={{ minWidth: '6.5rem' }}
        onClick={() => mostra(v => !v)}>
        {visibile ? 'Nascondi foto' : 'Mostra foto'}
      </Button>
    </>
  )
}
