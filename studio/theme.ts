import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

type Surface = 'light' | 'dark'
export const StudioSurface = createContext<Surface>('light')
export const useSurface = () => useContext(StudioSurface)

function clearTransition() {
  const root = document.documentElement
  root.removeAttribute('data-changing')
  root.style.removeProperty('--theme-origin')
}

export function useStudioTheme() {
  const [surface, setSurface] = useState<Surface>('light')
  const [dark, setDark] = useState(false)
  const active = useRef<ViewTransition | null>(null)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.surface = surface
    return () => { delete root.dataset.surface }
  }, [surface])

  useLayoutEffect(() => () => {
    active.current?.skipTransition()
    active.current = null
    clearTransition()
  }, [])

  function change(checked: boolean) {
    setDark(checked)
    const next = checked ? 'dark' : 'light'
    const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
    active.current?.skipTransition()
    active.current = null
    clearTransition()
    const root = document.documentElement
    if (!document.startViewTransition || reduced.matches || next === surface) {
      setSurface(next)
      return
    }

    const control = document.querySelector('header .switch-track')!.getBoundingClientRect()
    root.style.setProperty('--theme-origin', (control.x + control.width / 2) + 'px ' + (control.y + control.height / 2) + 'px')
    // Only the latest request may update the live page after the old frame is captured.
    const transition = document.startViewTransition(() => {
      if (active.current !== transition) return
      clearTimeout(deadline)
      root.setAttribute('data-changing', '')
      flushSync(() => setSurface(next))
    })
    active.current = transition
    // A throttled renderer must not hold the new palette waiting for a snapshot.
    const deadline = window.setTimeout(() => {
      if (active.current !== transition) return
      active.current = null
      transition.skipTransition()
      clearTransition()
      setSurface(next)
    }, 180)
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
  return { surface, dark, change }
}
