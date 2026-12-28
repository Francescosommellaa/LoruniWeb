import { useSyncExternalStore } from 'react'

const fine = matchMedia('(hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) and (prefers-reduced-motion: no-preference) and (forced-colors: none)')
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
function subscribe(update: () => void) {
  fine.addEventListener('change', update)
  return () => fine.removeEventListener('change', update)
}

export function usePointerEffects() {
  return useSyncExternalStore(subscribe, () => fine.matches)
}

function subscribeMotion(update: () => void) {
  motion.addEventListener('change', update)
  return () => motion.removeEventListener('change', update)
}

export function useSceneMotion() {
  return useSyncExternalStore(subscribeMotion, () => motion.matches)
}
