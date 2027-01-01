import { motionMedia } from '../motion/runtime'
import { useLayoutEffect, useState, type PointerEvent } from 'react'

// Anticipate once per mouse entry. Don't replay after a press or a motion
// preference change under a stationary pointer.
export function useChevron(expanded: boolean, unavailable?: boolean) {
  const [hover, setHover] = useState<{ motion: MediaQueryList, expanded: boolean } | null>(null)
  const center = () => setHover(null)
  if (hover && (unavailable || hover.expanded !== expanded)) center()
  useLayoutEffect(() => {
    hover?.motion.addEventListener('change', center)
    return () => hover?.motion.removeEventListener('change', center)
  }, [hover])

  return {
    'data-anticipate': hover ? '' : undefined,
    onPointerEnter(event: PointerEvent<HTMLButtonElement>) {
      if (unavailable || event.pointerType !== 'mouse' || event.buttons) return
      const motion = matchMedia(motionMedia.hover)
      if (motion.matches) setHover({ motion, expanded })
    },
    onPointerDown: center, onPointerLeave: center, onPointerCancel: center, onKeyDown: center,
  }
}
