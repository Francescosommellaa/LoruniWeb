import { useLayoutEffect, useRef } from 'react'
import { NavigationLink } from '../../src/components/NavigationLink'

type Props = {
  section: string
  sections: string[]
  label: string
  prepare?: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

export function SectionNav({ section, sections, label, prepare }: Props) {
  const nav = useRef<HTMLElement>(null)
  const indicator = useRef<HTMLSpanElement>(null)
  const column = sections.indexOf(section) + 1

  useLayoutEffect(() => {
    const line = indicator.current!
    const active = nav.current!.querySelector('a[aria-current]')
    if (!active) {
      line.style.gridColumn = ''
      return
    }

    // Capture the visible line before switching tracks, including mid-reversal.
    const from = line.style.gridColumn ? line.getBoundingClientRect() : null
    const to = active.getBoundingClientRect()
    const viewport = window.innerWidth
    line.classList.remove('moving')
    line.style.gridColumn = column + ' / span 1'
    if (!from?.width || !to.width) return

    line.style.setProperty('--slide-x', from.left - to.left + 'px')
    line.style.setProperty('--slide-scale', String(from.width / to.width - 1))
    line.style.setProperty('--slide-viewport', viewport + 'px')
    // Commit the starting state before transitioning back to the new track.
    line.getBoundingClientRect()
    line.classList.add('moving')
    const [transition] = line.getAnimations()
    if (!transition) return
    // Start with the navigation event even if the previous page is still being composited.
    if (transition.pending) transition.startTime = performance.now()

    // Grid keeps the line aligned. Only an in-flight slide needs interruption.
    const stop = () => {
      const current = active.getBoundingClientRect()
      if (window.innerWidth !== viewport || current.left !== to.left || current.width !== to.width) {
        line.classList.remove('moving')
      }
    }
    const cleanup = () => {
      window.removeEventListener('resize', stop)
      document.fonts.removeEventListener('loadingdone', stop)
    }
    window.addEventListener('resize', stop)
    document.fonts.addEventListener('loadingdone', stop)
    void transition.finished.then(cleanup, cleanup)
    return cleanup
  }, [column])

  return (
    <nav ref={nav} className="section-nav" aria-label={label}>
      {sections.map(item => (
        <NavigationLink key={item} href={'#' + item.toLowerCase()} {...prepare?.(item.toLowerCase())} aria-current={section === item ? 'page' : undefined}>
          {item}
        </NavigationLink>
      ))}
      <span className="indicator" aria-hidden="true" hidden={!column} ref={indicator} />
    </nav>
  )
}
