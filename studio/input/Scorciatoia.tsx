import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '../../src/components/Input'

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [testo, scrivi] = useState('')
  return <Input surface={surface} type="search" label="Ricerca rapida" startIcon={<Search />}
    value={testo} onChange={event => scrivi(event.target.value)} suffix={testo ? 'Esc' : 'Ctrl K'}
    dividers={false} placeholder="Cerca" autoComplete="off" />
}
