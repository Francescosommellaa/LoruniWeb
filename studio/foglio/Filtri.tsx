import { useState } from 'react'
import { Checkbox } from '../../src/components/Checkbox'
import { Foglio } from '../../src/components/Foglio'

const cocktail = [
  { nome: 'Luna', note: ['Agrumato', 'Erbaceo'] },
  { nome: 'Bosco', note: ['Erbaceo', 'Affumicato'] },
  { nome: 'Alba', note: ['Agrumato'] },
]

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const [filtri, setFiltri] = useState<string[]>([])
  const risultati = cocktail.filter(({ note }) =>
    !filtri.length || note.some(nota => filtri.includes(nota)))

  return (
    <>
      <Foglio surface={surface} trigger="Filtra cocktail" title="Filtra per gusto" side="left">
        <p>Mostra i cocktail con almeno una delle note selezionate.</p>
        {['Agrumato', 'Erbaceo', 'Affumicato'].map(nota => (
          <Checkbox key={nota} label={nota} surface={surface} checked={filtri.includes(nota)}
            onCheckedChange={attivo => setFiltri(attivo
              ? [...filtri, nota] : filtri.filter(f => f !== nota))} />
        ))}
        <div aria-live="polite">
          <p className="type-brand-heading-s">{risultati.length} cocktail</p>
          {risultati.map(({ nome, note }) => (
            <p key={nome}>{nome} · {note.join(', ')}</p>
          ))}
        </div>
      </Foglio>
      <output>{risultati.map(c => c.nome).join(' · ')}</output>
    </>
  )
}
