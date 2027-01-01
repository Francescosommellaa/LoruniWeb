import { motionMedia } from '../../motion/runtime'
import { useSyncExternalStore } from 'react'

const fine = matchMedia(motionMedia.fine)
const motion = matchMedia(motionMedia.visual)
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
