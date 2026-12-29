import { useState } from 'react'
import { Cursor } from '../../src/components/cursor/Cursor'
import { Switch } from '../../src/components/Switch'
import { useSurface } from '../theme'

export function Preview({ Example, id }: { Example: (props: { loading: boolean }) => React.ReactNode, id: string }) {
  const [loading, setLoading] = useState(true)
  const surface = useSurface()
  return (
    <Cursor enabled style={{ position: 'relative', padding: 'var(--gap)', display: 'flex', flexWrap: 'wrap',
      alignItems: 'center', justifyContent: 'space-between', gap: 'var(--gap)' }}>
      <Example loading={loading} />
      <Switch label="In caricamento" aria-describedby={'componenti/skeleton/' + id}
        surface={surface} checked={loading} onCheckedChange={setLoading} />
    </Cursor>
  )
}
