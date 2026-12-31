import { useState } from 'react'
import { Filters, type FilterValues } from '../../src/components/Filters'

const carta = [
  { nome: 'Luna', gusto: 'Agrumato', analcolico: false },
  { nome: 'Bosco', gusto: 'Erbaceo', analcolico: false },
  { nome: 'Alba', gusto: 'Agrumato', analcolico: true },
]
const gusti = [...new Set(carta.map(c => c.gusto))].map(label => ({ label, value: label }))

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [filtri, scegli] = useState<FilterValues>({})
  const risultati = carta.filter(c =>
    (!filtri.gusto || c.gusto === filtri.gusto) &&
    (!filtri.analcolico || c.analcolico))

  return <>
    <Filters surface={surface} label="Filtri della carta" value={filtri} onValueChange={scegli} filters={[
      { key: 'gusto', label: 'Gusto', options: gusti },
      { key: 'analcolico', label: 'Senza alcol', boolean: true },
    ]} />
    <output>{risultati.length
      ? risultati.length + ' cocktail su ' + carta.length
      : 'Nessun cocktail. Togli un filtro per ampliare la ricerca.'}</output>
    {risultati.length > 0 && <ul aria-label="Cocktail">
      {risultati.map(c => <li key={c.nome}>
        <strong>{c.nome}</strong>
        <span>{c.gusto}{c.analcolico && ' · Senza alcol'}</span>
      </li>)}
    </ul>}
  </>
}
