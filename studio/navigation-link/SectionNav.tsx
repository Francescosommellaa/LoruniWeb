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
  const target = useRef('')

  useLayoutEffect(() => {
    const bar = nav.current!
    const line = indicator.current!
    const active = bar.querySelector('a[aria-current]')
    line.hidden = !active
    if (!active) return
    const align = (animate: boolean) => {
      const { left, width } = active.getBoundingClientRect()
      const position = `translateX(${left - bar.getBoundingClientRect().left}px) scaleX(${width})`
      if (position === target.current) return
      target.current = position
      line.classList.toggle('moving', animate)
      line.style.transform = position
    }
    // Animate navigation only. A font swap or reflow should track the label immediately.
    align(Boolean(target.current))
    // Start with the navigation event even if the previous page is still being composited.
    for (const transition of line.getAnimations()) {
      if (transition.pending) transition.startTime = performance.now()
    }
    const resize = new ResizeObserver(() => align(false))
    resize.observe(bar)
    bar.querySelectorAll('a').forEach(item => resize.observe(item))
    const alignFonts = () => align(false)
    document.fonts.addEventListener('loadingdone', alignFonts)
    return () => {
      resize.disconnect()
      document.fonts.removeEventListener('loadingdone', alignFonts)
    }
  }, [section])

  return (
    <nav ref={nav} className="section-nav" aria-label={label}>
      {sections.map(item => (
        <NavigationLink key={item} href={'#' + item.toLowerCase()} {...prepare?.(item.toLowerCase())} aria-current={section === item ? 'page' : undefined}>
          {item}
        </NavigationLink>
      ))}
      <span className="indicator" aria-hidden="true" ref={indicator} />
    </nav>
  )
}
