import { useCallback, useRef } from 'react'
import { flushSync } from 'react-dom'
import './theme.css'
import { motionMedia, motion } from './runtime'

function clearTransition() {
  const root = document.documentElement
  root.removeAttribute('data-changing')
  root.style.removeProperty('--theme-origin')
}

export function useThemeTransition() {
  const active = useRef<ViewTransition | null>(null)

  const cancel = useCallback(() => {
    active.current?.skipTransition()
    active.current = null
    clearTransition()
  }, [])

  function reveal(origin: Element | null, apply: () => void) {
    const reduced = matchMedia(motionMedia.static)
    cancel()
    const root = document.documentElement
    if (!document.startViewTransition || reduced.matches || !origin) {
      apply()
      return
    }

    const control = origin.getBoundingClientRect()
    root.style.setProperty('--theme-origin', (control.x + control.width / 2) + 'px ' + (control.y + control.height / 2) + 'px')
    // Only the latest request may update the live page after the old frame is captured.
    const transition = document.startViewTransition(() => {
      if (active.current !== transition) return
      clearTimeout(deadline)
      root.setAttribute('data-changing', '')
      flushSync(apply)
    })
    active.current = transition
    // A throttled renderer must not hold the new palette waiting for a snapshot.
    const deadline = window.setTimeout(() => {
      if (active.current !== transition) return
      active.current = null
      transition.skipTransition()
      clearTransition()
      apply()
    }, motion.themeFallback)
    const stop = () => transition.skipTransition()
    // CSS can cancel the effect before the media-query change event is dispatched.
    void transition.ready.then(() => {
      const smoke = document.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'theme-smoke')
      if (smoke) void smoke.finished.catch(stop)
    }, stop)
    reduced.addEventListener('change', stop)
    void transition.finished.finally(() => {
      clearTimeout(deadline)
      reduced.removeEventListener('change', stop)
      if (active.current === transition) {
        active.current = null
        clearTransition()
      }
    })
  }
  return { cancel, reveal }
}
