import { motionMedia, motion } from '../src/motion/runtime'
import { createContext, useContext, useInsertionEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

type Surface = 'light' | 'dark'
const themeKey = 'loruni.studio.theme'
const system = matchMedia('(prefers-color-scheme: dark)')
const systemTheme = (): Surface => system.matches ? 'dark' : 'light'

function savedTheme(): Surface | null {
  try {
    const value = localStorage.getItem(themeKey)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export const StudioSurface = createContext<Surface>('light')
export const useSurface = () => useContext(StudioSurface)

function clearTransition() {
  const root = document.documentElement
  root.removeAttribute('data-changing')
  root.style.removeProperty('--theme-origin')
}

export function useStudioTheme() {
  const [initial] = useState(savedTheme)
  const manual = useRef(initial !== null)
  // Reading matches on a route render during resize can consume a pending change event.
  const [surface, setSurface] = useState(() => initial ?? systemTheme())
  const [preference, setPreference] = useState<Surface | 'system'>(initial ?? 'system')
  const active = useRef<ViewTransition | null>(null)

  // Install the palette before child layout effects measure the header.
  // Otherwise its background transitions from the default light surface on reload.
  useInsertionEffect(() => {
    const root = document.documentElement
    root.dataset.surface = surface
    return () => { delete root.dataset.surface }
  }, [surface])

  function cancel() {
    active.current?.skipTransition()
    active.current = null
    clearTransition()
  }

  useLayoutEffect(() => {
    function sync(preference: Surface | null) {
      cancel()
      manual.current = preference !== null
      const next = preference ?? systemTheme()
      setSurface(next)
      setPreference(preference ?? 'system')
    }
    function followSystem() {
      if (!manual.current) sync(null)
    }
    function fromTab(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) sync(savedTheme())
    }
    system.addEventListener('change', followSystem)
    window.addEventListener('storage', fromTab)
    return () => {
      system.removeEventListener('change', followSystem)
      window.removeEventListener('storage', fromTab)
      cancel()
    }
  }, [])

  function change(value: Surface | 'system') {
    setPreference(value)
    const next = value === 'system' ? systemTheme() : value
    manual.current = value !== 'system'
    try {
      if (value === 'system') localStorage.removeItem(themeKey)
      else localStorage.setItem(themeKey, value)
    } catch {
      // Storage can be blocked even when the page itself is usable.
    }
    const reduced = matchMedia(motionMedia.static)
    cancel()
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
  return { surface, preference, change }
}
