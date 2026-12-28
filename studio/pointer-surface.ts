import { useSyncExternalStore } from 'react'

const fine = matchMedia('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
const supported = CSS.supports('backdrop-filter', 'url("#smoke")') &&
  CSS.supports('mask-image', 'radial-gradient(black,transparent)') && 'SVGFEDisplacementMapElement' in window
function subscribe(update: () => void) {
  fine.addEventListener('change', update)
  return () => fine.removeEventListener('change', update)
}

export function usePointerEffects() {
  return useSyncExternalStore(subscribe, () => supported && fine.matches)
}

// Attach only to the containing surface. Native clicks, focus and capture stay with the control.
export function track(layer: HTMLElement, move: (x: number, y: number, event: PointerEvent) => void,
  clear: () => void, fadeOnLeave = false) {
  const host = layer.parentElement!
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  function sample(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !fine.matches) return clear()
    const rect = host.getBoundingClientRect()
    move(event.clientX - rect.left, event.clientY - rect.top, event)
  }
  host.addEventListener('pointermove', sample, options)
  host.addEventListener('pointerdown', sample, options)
  host.addEventListener('pointerup', sample, options)
  if (!fadeOnLeave) {
    host.addEventListener('pointerleave', clear, options)
    window.addEventListener('scroll', clear, { ...options, capture: true })
    window.addEventListener('resize', clear, options)
  }
  host.addEventListener('pointercancel', clear, options)
  window.addEventListener('blur', clear, options)
  document.addEventListener('visibilitychange', clear, options)
  return () => {
    events.abort()
    clear()
  }
}
