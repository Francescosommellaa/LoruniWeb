import { useState } from 'react'
import { Inbox } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { EmptyState } from '../../src/components/EmptyState'
import { IconCircle } from '../../src/components/IconCircle'

export function Ingresso() {
  const [entry, setEntry] = useState(0)
  return <>
    <EmptyState key={entry} heading="h4" title="Nessuna nota" description="Le note appariranno qui."
      icon={<IconCircle icon={Inbox} enter />} />
    <Button variant="outline" onClick={() => setEntry(n => n + 1)}>Ripeti ingresso</Button>
  </>
}
