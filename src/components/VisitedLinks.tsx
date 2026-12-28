import { useLayoutEffect, useRef } from 'react'
import './VisitedLinks.css'

// Scope visits to this document. Studio replaces its links on each view change.
export function VisitedLinks({ view = '' }: { view?: string }) {
  const opened = useRef(new Set<string>())
  useLayoutEffect(() => {
    const root = document.getElementById('root')!
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]')).filter(link =>
      link.textContent?.trim() && /^https?:$/.test(link.protocol) &&
      !link.matches('.control-surface, .skip, .skip-link, [download]'))
    const visited = opened.current
    const saved = history.state?.loruniVisited
    if (Array.isArray(saved)) {
      for (const index of saved) {
        if (Number.isInteger(index) && links[index]) visited.add(links[index].href)
      }
    }

    function sync() {
      for (const link of links) {
        const marked = visited.has(link.href) && !link.hasAttribute('aria-current')
        if (marked) {
          link.setAttribute('data-visited', '')
          link.setAttribute('aria-description', 'Già visitato')
        } else if (link.hasAttribute('data-visited')) {
          link.removeAttribute('data-visited')
          link.removeAttribute('aria-description')
        }
      }
    }

    function activate(event: MouseEvent) {
      if (event.defaultPrevented || event.button > 1 || !(event.target instanceof Element)) return
      const link = event.target.closest('a')
      if (!link || !links.includes(link) || link.hasAttribute('aria-current')) return
      visited.add(link.href)
      sync()
      // Back may rebuild the source document instead of restoring it from cache.
      // Store only positions in this entry, never URLs or labels.
      if (link.getAttribute('href')?.startsWith('#') || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return
      const loruniVisited = links.flatMap((item, index) => visited.has(item.href) ? [index] : [])
      try {
        history.replaceState({ ...history.state, loruniVisited }, '')
      } catch {
        // A restricted browser can still follow the link and restore a cached page.
      }
    }

    sync()
    root.addEventListener('click', activate)
    root.addEventListener('auxclick', activate)
    return () => {
      root.removeEventListener('click', activate)
      root.removeEventListener('auxclick', activate)
    }
  }, [view])
  return null
}
