import { motionMedia } from '../motion/runtime'
import { createContext, useContext, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'

const preference = typeof window === 'undefined'
  ? null
  : window.matchMedia(motionMedia.reduced)
const subscribe = (onChange: () => void) => {
  preference?.addEventListener('change', onChange)
  return () => preference?.removeEventListener('change', onChange)
}
const snapshot = () => preference?.matches ?? false
const serverSnapshot = () => false
const ReducedMotionContext = createContext(false)

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, snapshot, serverSnapshot)
  return (
    <ReducedMotionContext.Provider value={reduced}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
        <LazyMotion features={domAnimation} strict>{children}</LazyMotion>
      </MotionConfig>
    </ReducedMotionContext.Provider>
  )
}

export function useReducedMotionPreference() {
  return useContext(ReducedMotionContext)
}
