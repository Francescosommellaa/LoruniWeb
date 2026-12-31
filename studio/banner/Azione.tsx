import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Banner } from '../../src/components/Banner'

export function Esempio() {
  const [saved, setSaved] = useState(false)
  return <Banner title="Luna" icon={saved ? BookmarkCheck : Bookmark}
    description="Gin, bergamotto e timo."
    action={{ label: saved ? 'Rimuovi dai preferiti' : 'Salva nei preferiti', onClick: () => setSaved(!saved) }} />
}
