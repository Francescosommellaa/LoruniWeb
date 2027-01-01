import { useThemeTransition } from '../src/motion/useThemeTransition'
import { createContext, useContext, useInsertionEffect, useLayoutEffect, useRef, useState } from 'react'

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

export function useStudioTheme() {
  const [initial] = useState(savedTheme)
  const manual = useRef(initial !== null)
  // Reading matches on a route render during resize can consume a pending change event.
  const [surface, setSurface] = useState(() => initial ?? systemTheme())
  const [preference, setPreference] = useState<Surface | 'system'>(initial ?? 'system')
  const { cancel, reveal } = useThemeTransition()

  // Install the palette before child layout effects measure the header.
  // Otherwise its background transitions from the default light surface on reload.
  useInsertionEffect(() => {
    const root = document.documentElement
    root.dataset.surface = surface
    return () => { delete root.dataset.surface }
  }, [surface])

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
  }, [cancel])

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
    reveal(next === surface ? null : document.querySelector('header .switch-track'), () => setSurface(next))
  }
  return { surface, preference, change }
}
