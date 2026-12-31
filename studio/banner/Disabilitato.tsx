import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Banner } from '../../src/components/Banner'

export function Esempio() {
  const [saved, setSaved] = useState(false)
  return <>
    <Banner disabled title="Luna" icon={saved ? BookmarkCheck : Bookmark}
      description="Gin, bergamotto e timo."
      action={{ label: saved ? 'Rimuovi dai preferiti' : 'Salva nei preferiti', onClick: () => setSaved(!saved) }} />
    <Banner disabled title="Musica dal vivo" description="Ogni venerdì dalle 21."
      action={{ label: 'Vedi programma', href: '#programma' }} />
  </>
}
