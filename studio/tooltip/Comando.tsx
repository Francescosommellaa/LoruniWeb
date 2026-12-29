import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '../../src/components/Button'
import { Tooltip } from '../../src/components/Tooltip'

export function Esempio() {
  const [saved, setSaved] = useState(false)
  return (
    <Tooltip trigger={
      <Button variant={saved ? 'primary' : 'outline'} icon={<Heart />} iconPosition="only"
        aria-label="Luna nei preferiti" aria-pressed={saved} onClick={() => setSaved(!saved)} />
    }>
      {saved ? 'Rimuovi dalla tua selezione' : 'Conserva la ricetta per dopo'}
    </Tooltip>
  )
}
