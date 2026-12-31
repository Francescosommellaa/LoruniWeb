import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '../../src/components/Input'

const ingredienti = ['Lime', 'Menta', 'Arancia', 'Salvia']

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [testo, scrivi] = useState('')
  const risultati = ingredienti.filter(nome => nome.toLowerCase().includes(testo.trim().toLowerCase()))

  return <Input surface={surface} type="search" size="small" label="Cerca" startIcon={<Search />}
    placeholder="Cerca un ingrediente" clearable autoComplete="off"
    value={testo} onChange={event => scrivi(event.target.value)}
    helperText={risultati.join(' · ') || 'Nessun ingrediente trovato.'} />
}
