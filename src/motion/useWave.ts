import { useLayoutEffect, useRef, useState } from 'react'

export function useWave(wave: boolean, showCheck = false) {
  const [phase, setPhase] = useState<'contact' | 'release' | 'return'>()
  const surface = useRef<HTMLSpanElement>(null)
  if (!wave && phase) setPhase(undefined)

  // Arm the return for asynchronous success too. The caller decides when
  // the check disappears, independently of the preceding press.
  if (wave && showCheck && phase !== 'return') setPhase('return')
  const gesture = showCheck ? 'confirmed' : phase

  useLayoutEffect(() => {
    if (gesture !== 'release' && gesture !== 'return') return
    // Both completion and cancellation (e.g. live reduced motion) clear the same gesture.
    const release = surface.current?.parentElement?.getAnimations().find(a =>
      a instanceof CSSAnimation && a.animationName === 'button-release')
    const finish = () => setPhase(undefined)
    if (!release) return finish()
    release.addEventListener('finish', finish)
    release.addEventListener('cancel', finish)
    return () => {
      release.removeEventListener('finish', finish)
      release.removeEventListener('cancel', finish)
    }
  }, [gesture, wave])

  return { phase, setPhase, gesture, surface }
}
