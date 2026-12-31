import { useState } from 'react'
import { ActionButton } from '../../src/components/ActionButton'

export function Esempio() {
  const [saved, setSaved] = useState(false)
  const [selected, setSelected] = useState(false)
  return <div className="action-bar">
    <output className="sr-only">Luna{saved && ' · Preferito'}{selected && ' · In selezione'}</output>
    <ActionButton action="dots" variant="outline" aria-label="Altre azioni per Luna" items={[
      { label: saved ? 'Rimuovi dai preferiti' : 'Salva nei preferiti', onSelect: () => setSaved(!saved) },
      { label: selected ? 'Togli dalla selezione' : 'Aggiungi alla selezione', onSelect: () => setSelected(!selected) },
    ]} />
  </div>
}
