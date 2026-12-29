import { useEffect, useId, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { ActionButton } from '../src/components/ActionButton'
import { Brace } from '../src/components/Brace'
import { showModalWithScrollLock } from '../src/components/dialog-scroll'
import { NavigationLink } from '../src/components/NavigationLink'
import { Separatore } from '../src/components/Separatore'
import { searchIcon } from './search-icons'
import { useSurface } from './theme'
import './search.css'

type Group = { title: string, pages: { title: string, href: string }[] }

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

export function StudioSearch({ groups }: { groups: Group[] }) {
  const surface = useSurface()
  const panelId = useId()
  const panel = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const openedAt = useRef('')
  const [query, setQuery] = useState<string | null>(null)
  const words = normalize(query?.trim() ?? '').split(/\s+/)
  const matches = query === null ? [] : groups.map(group => ({
    ...group,
    pages: group.pages.filter(page => {
      const text = normalize(group.title + ' ' + page.title + ' ' + page.href)
      return words.every(word => text.includes(word))
    }),
  })).filter(group => group.pages.length)

  function filter(value: string) {
    setQuery(value)
    panel.current!.scrollTop = 0
    results.current!.scrollTop = 0
  }

  function open() {
    const dialog = panel.current!
    openedAt.current = location.hash
    if (dialog.open) field.current!.focus()
    else {
      setQuery('')
      field.current!.setAttribute('data-focus-entry', '')
      showModalWithScrollLock(dialog, field.current)
    }
    dialog.scrollTop = 0
    results.current!.scrollTop = 0
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.isComposing) {
        event.preventDefault()
        open()
      }
    }
    const close = () => {
      if (openedAt.current !== location.hash) panel.current?.close()
    }
    window.addEventListener('keydown', shortcut)
    window.addEventListener('hashchange', close)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('hashchange', close)
    }
  }, [])

  return <>
    <ActionButton action="dialog" variant="ghost" size="small" className="search-trigger" icon={<Search />}
      aria-label="Cerca" aria-keyshortcuts="Control+k Meta+k"
      aria-controls={panelId} expanded={query !== null} onExpandedChange={next => next ? open() : panel.current?.close()} />
    <dialog className="studio-search brace" data-surface={surface} id={panelId} ref={panel} aria-label="Cerca nello Studio"
      onClose={() => { if (!panel.current?.open) setQuery(null) }}
      onClick={event => {
        if (event.target === event.currentTarget) {
          const box = event.currentTarget.getBoundingClientRect()
          if (event.clientX < box.left || event.clientX >= box.right || event.clientY < box.top || event.clientY >= box.bottom) {
            event.currentTarget.close()
          }
          return
        }
        const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.currentTarget.close()
        if (link.hash === location.hash) {
          const target = document.getElementById(link.hash.slice(1)) ?? document.querySelector('main')
          target?.focus({ preventScroll: true })
          target?.scrollIntoView({ block: 'start' })
        }
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Escape') {
          event.preventDefault()
          panel.current!.close()
          return
        }
        const links = Array.from(results.current!.querySelectorAll<HTMLAnchorElement>('a[href]'))
        if (event.key === 'Enter' && event.target === field.current) links[0]?.click()
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        const index = links.findIndex(link => link === document.activeElement)
        const next = index + (event.key === 'ArrowDown' ? 1 : -1)
        if (next < 0 || !links.length) field.current!.focus()
        else links[Math.min(next, links.length - 1)].focus()
      }}>
      <div className="search-bar">
        <Search aria-hidden="true" />
        <div className="search-field">
          <input ref={field} type="search" autoComplete="off" placeholder="Cerca nello Studio…"
            onBlur={event => event.currentTarget.removeAttribute('data-focus-entry')}
            aria-label="Cerca nello Studio" value={query ?? ''} onChange={event => filter(event.target.value)} />
          <ActionButton action="remove" embedded className="text-input-clear" aria-label="Cancella ricerca"
            disabled={!query} onRemove={() => {
              filter('')
              field.current!.focus()
            }} />
        </div>
        <button type="button" aria-label="Chiudi ricerca" onClick={() => panel.current!.close()}><kbd>Esc</kbd></button>
      </div>
      <Separatore />
      <Brace nativeFocus className="search-results" ref={results} surface={surface} label="Risultati della ricerca">
        {query !== null && !matches.length && <p role="status">Nessun risultato</p>}
        {matches.map(group => <section key={group.title}>
          <h2>{group.title}</h2>
          {group.pages.map(page => <NavigationLink className="index-entry" icon={searchIcon(page.href)} iconPosition="start"
            href={page.href} key={page.href}>{page.title}</NavigationLink>)}
        </section>)}
      </Brace>
    </dialog>
  </>
}
