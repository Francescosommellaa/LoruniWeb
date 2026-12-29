import { useState } from 'react'
import { EmptyState } from '../../src/components/EmptyState'
import { Switch } from '../../src/components/Switch'

const carta = [
  { nome: 'Luna', analcolico: false },
  { nome: 'Bosco', analcolico: false },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [filtro, filtra] = useState(true)
  const risultati = carta.filter(c => !filtro || c.analcolico)

  return (
    <>
      <Switch label="Senza alcol" surface={surface} checked={filtro} onCheckedChange={filtra} />
      <div aria-live="polite" aria-atomic="true">
        {risultati.length > 0
          ? <ul aria-label="Cocktail">{risultati.map(c => <li key={c.nome}>{c.nome}</li>)}</ul>
          : <EmptyState heading="h3" title="Nessun cocktail senza alcol"
              description="Disattiva il filtro per vedere tutti i cocktail della carta." />}
      </div>
    </>
  )
}
