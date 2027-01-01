import { useLayoutEffect, useRef, useState } from 'react'
import { NavigationLink } from '../../src/components/NavigationLink'

type Props = {
  section: string
  sections: string[]
  label: string
  prepare?: (id: string) => { onFocus: () => void, onMouseEnter: () => void }
}

function useSectionLine(column: number, visible = true) {
  const indicator = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const line = indicator.current!
    const link = line.parentElement!.querySelectorAll('a')[column - 1]
    if (!link) {
      line.style.removeProperty('--section-track')
      return
    }

    // Capture the visible line before switching tracks, including mid-reversal.
    // Keep an idle preview on the current track without animating it on taps or key presses.
    const slide = visible || getComputedStyle(line).opacity !== '0'
    const from = slide && line.style.getPropertyValue('--section-track') ? line.getBoundingClientRect() : null
    const to = link.getBoundingClientRect()
    const viewport = window.innerWidth
    line.classList.remove('moving')
    line.style.setProperty('--section-track', String(column))
    if (!from?.width || !to.width) return

    const target = line.getBoundingClientRect()
    if (from.left === target.left && from.top === target.top && from.width === target.width) return
    line.style.setProperty('--slide-x', from.left - target.left + 'px')
    line.style.setProperty('--slide-y', from.top - target.top + 'px')
    line.style.setProperty('--slide-scale', String(from.width / to.width - 1))
    line.style.setProperty('--slide-viewport', viewport + 'px')
    line.style.setProperty('--slide-rem', getComputedStyle(document.documentElement).fontSize)
    // Commit the starting state before transitioning back to the new track.
    line.getBoundingClientRect()
    line.classList.add('moving')
    const transition = line.getAnimations().find(animation =>
      animation instanceof CSSTransition && animation.transitionProperty === '--section-slide')
    if (!transition) return
    // Start with the navigation event even if the previous page is still being composited.
    if (transition.pending) transition.startTime = performance.now()

    // Grid keeps the line aligned. Only an in-flight slide needs interruption.
    const stop = () => {
      const current = link.getBoundingClientRect()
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
  }, [column, visible])

  return indicator
}

export function SectionNav({ section, sections, label, prepare }: Props) {
  const column = sections.indexOf(section) + 1
  const [hovered, setHovered] = useState(0)
  const previewing = hovered !== 0 && hovered !== column
  const indicator = useSectionLine(column)
  const preview = useSectionLine(hovered || column, previewing)

  return (
    <nav className="section-nav" aria-label={label}>
      {sections.map((item, index) => (
        <NavigationLink key={item} href={'#' + item.toLowerCase()} {...prepare?.(item.toLowerCase())}
          aria-current={section === item ? 'page' : undefined}
          onPointerEnter={event => {
            if (event.pointerType !== 'touch') setHovered(index + 1)
          }}
          onPointerLeave={() => setHovered(0)}>
          {item}
        </NavigationLink>
      ))}
      <span className="section-line section-hover" aria-hidden="true" hidden={!column}
        data-hover={previewing || undefined} ref={preview} />
      <span className="section-line indicator" aria-hidden="true" hidden={!column} ref={indicator} />
    </nav>
  )
}
