import { useId, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { ActionButton } from '../../src/components/ActionButton'
import { Button } from '../../src/components/Button'
import { TextInput } from '../../src/components/TextInput'

const drinks = ['Luna', 'Alba', 'Tramonto']

export function Esempio({ surface = 'light' }: { surface?: 'light' | 'dark' }) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(drinks[0])
  const [query, setQuery] = useState<string | null>(null)
  const results = drinks.filter(name => name.toLowerCase().includes(query?.trim().toLowerCase() ?? ''))

  function choose(name: string) {
    setSelected(name)
    dialog.current?.close()
  }

  return <div className="action-bar">
    <output className="sr-only">{selected}</output>
    <ActionButton action="dialog" variant="outline" aria-label="Cerca un cocktail" icon={<Search />}
      aria-controls={id} expanded={query !== null} onExpandedChange={open => {
        if (!open) return dialog.current?.close()
        setQuery('')
        dialog.current?.showModal()
      }} />
    <dialog id={id} ref={dialog} className="studio-search action-drinks" closedby="any" aria-label="Cerca un cocktail"
      onClose={event => { if (!event.currentTarget.open) setQuery(null) }}
      onKeyDown={event => {
        if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
          event.preventDefault()
          dialog.current?.close()
        }
      }}>
      <div className="action-bar">
        <TextInput type="search" label="Cerca un cocktail" surface={surface} clearable autoComplete="off"
          value={query ?? ''} onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing && results.length) choose(results[0])
          }} />
        <ActionButton action="close" variant="ghost" size="large" aria-label="Chiudi ricerca"
          onClose={() => dialog.current?.close()} />
      </div>
      <div className="action-choices">
        {results.map(name => <Button key={name} variant="secondary" onClick={() => choose(name)}>{name}</Button>)}
        {!results.length && <span role="status">Nessun cocktail trovato.</span>}
      </div>
    </dialog>
  </div>
}
