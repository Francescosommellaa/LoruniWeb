import { useSyncExternalStore } from 'react'

const fine = matchMedia('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
const supported = CSS.supports('backdrop-filter', 'url("#smoke")') &&
  CSS.supports('mask-image', 'radial-gradient(black,transparent)') && 'SVGFEDisplacementMapElement' in window
function subscribe(update: () => void) {
  fine.addEventListener('change', update)
  return () => fine.removeEventListener('change', update)
}

export function usePointerEffects() {
  return useSyncExternalStore(subscribe, () => supported && fine.matches)
}

function subscribeMotion(update: () => void) {
  motion.addEventListener('change', update)
  return () => motion.removeEventListener('change', update)
}

export function useSmokeEffects() {
  return useSyncExternalStore(subscribeMotion, () => motion.matches && 'CanvasRenderingContext2D' in window)
}

// Attach only to the containing surface. Native clicks, focus and capture stay with the control.
export function track(host: HTMLElement, move: (event: PointerEvent) => void, clear: () => void) {
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  function sample(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !fine.matches) return clear()
    move(event)
  }
  host.addEventListener('pointermove', sample, options)
  host.addEventListener('pointerdown', sample, options)
  host.addEventListener('pointerup', sample, options)
  host.addEventListener('pointercancel', clear, options)
  window.addEventListener('blur', clear, options)
  document.addEventListener('visibilitychange', clear, options)
  return () => {
    events.abort()
    clear()
  }
}
