import { motionMedia } from '../motion/runtime'
import { useLayoutEffect, useRef, useState } from 'react'
import { BackToTop } from './BackToTop'
import './PageScroll.css'

export function PageScroll({ home = false, background, route }: {
  home?: boolean
  background?: 'light' | 'dark'
  route?: string
}) {
  const end = useRef<HTMLDivElement>(null)
  const [atBottom, setAtBottom] = useState(false)
  const destination = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const edge = end.current!
    const shell = edge.parentElement!
    const reduced = matchMedia(motionMedia.reduced)
    const position = { previous: 0, limit: 0, bottom: null as boolean | null }
    let restoring = route !== undefined
    if (restoring) shell.removeAttribute('data-descending')

    function update() {
      const { previous, limit } = position
      const y = Math.max(0, Math.min(scrollY, limit))
      if (y <= 1 || Math.abs(y - previous) >= 5) {
        shell.toggleAttribute('data-descending', !restoring && y > 1 && y > previous)
        position.previous = y
      }
      shell.toggleAttribute('data-scrolled', y > 1)
      const bottom = limit > 0 && limit - y <= 1
      if (bottom !== position.bottom) {
        position.bottom = bottom
        setAtBottom(bottom)
      }
    }
    function measure() {
      position.limit = Math.max(0, document.documentElement.scrollHeight - innerHeight)
      edge.hidden = !position.limit
      update()
    }

    // Let the browser handle fragments, focus and history. Only smooth explicit
    // local navigation, never scroll restoration or the accessibility shortcut.
    function prepare(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          reduced.matches || !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]:not(.skip-link)')
      if (!link) return
      destination.current = document.getElementById(link.hash.slice(1))
      shell.toggleAttribute('data-gliding', !!destination.current)
    }
    function finish() {
      shell.removeAttribute('data-gliding')
      destination.current = null
    }
    function stop() {
      restoring = false
      if (!destination.current) return
      finish()
      window.scrollTo({ top: scrollY, behavior: 'instant' })
    }
    function preference() {
      if (!reduced.matches || !destination.current) return
      destination.current.scrollIntoView({ behavior: 'instant' })
      finish()
    }
    const controller = new AbortController()
    const options = { signal: controller.signal, passive: true }
    if (home) shell.addEventListener('click', prepare, options)
    window.addEventListener('scroll', update, options)
    window.addEventListener('resize', measure, options)
    window.addEventListener('scrollend', finish, options)
    window.addEventListener('wheel', stop, options)
    window.addEventListener('pointerdown', stop, options)
    window.addEventListener('keydown', stop, options)
    reduced.addEventListener('change', preference, options)
    const observer = new ResizeObserver(measure)
    observer.observe(shell)
    measure()
    // History restoration, anchor positioning and font layout can all move
    // the initial viewport. Start tracking direction at the resulting offset.
    let frame = 0
    function settle() {
      void document.fonts.ready.then(() => {
        if (controller.signal.aborted || !restoring) return
        frame = requestAnimationFrame(() => {
          if (!restoring) return
          const anchor = document.getElementById(location.hash.slice(1))
          if (anchor && anchor === document.activeElement) {
            anchor.scrollIntoView({ block: 'start', behavior: 'instant' })
          }
          measure()
          restoring = false
        })
      })
    }
    if (restoring) {
      if (document.readyState === 'complete') settle()
      else window.addEventListener('load', settle, { ...options, once: true })
    }
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controller.abort()
      finish()
    }
  }, [home, route])

  function returnToTop() {
    destination.current = end.current!.parentElement!
    destination.current.querySelector('main')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: matchMedia(motionMedia.reduced).matches ? 'instant' : 'smooth' })
  }

  return (
    <div className="page-end" ref={end}>
      {home
        ? <BackToTop className="bar-top" href="#inizio" background="dark" atBottom={atBottom} />
        : <BackToTop background={background} onReturn={returnToTop} atBottom={atBottom} />}
    </div>
  )
}
