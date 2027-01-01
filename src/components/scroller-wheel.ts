import { motionMedia, motion } from '../motion/runtime'
import { cancelFrame, easeInOut, easeOut, frame } from 'motion'

// Only translate vertical wheel input. Touch, the native grip and horizontal
// trackpad gestures keep the browser's own position and momentum.
export function horizontalWheel(area: HTMLElement) {
  const reduced = matchMedia(motionMedia.reduced)
  const events = new AbortController()
  const options = { signal: events.signal }
  let target = 0
  let start = 0
  let last = 0
  let elapsed = 0
  let previous = 0
  let moving = false
  let ease = easeInOut

  function stop() {
    moving = false
    cancelFrame(update)
  }
  function finish() {
    if (moving && area.scrollLeft === last) area.scrollLeft = target
    stop()
  }
  function update() {
    if (!moving || area.scrollLeft !== last) return stop()
    // Do not jump across the gallery after a slow paint.
    const now = performance.now()
    elapsed += Math.min(now - previous, 1000 / 60)
    previous = now
    const progress = elapsed / motion.wheel
    if (progress >= 1) return finish()
    area.scrollLeft = start + (target - start) * ease(progress)
    last = area.scrollLeft
  }

  function wheel(event: WheelEvent) {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
      event.altKey || event.shiftKey || event.deltaX || !event.deltaY) return stop()
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? area.clientWidth
      : event.deltaMode === WheelEvent.DOM_DELTA_LINE ? parseFloat(getComputedStyle(area).fontSize) : 1
    const delta = event.deltaY * unit
    const limit = area.scrollWidth - area.clientWidth
    const x = area.scrollLeft
    if (delta > 0 ? x >= limit : x <= 0) return stop()

    const forward = moving && x === last && (target - x) * delta > 0
    target = Math.max(0, Math.min(limit, (forward ? target : x) + delta))
    event.preventDefault()
    if (reduced.matches || Math.abs(target - x) <= 12) {
      stop()
      area.scrollLeft = target
      return
    }

    // Start gently. Further notches keep the rail moving instead of easing in again.
    ease = forward ? easeOut : easeInOut
    const response = moving && !forward ? 12 : 6
    area.scrollLeft = x + Math.sign(delta) * Math.min(response, Math.abs(delta))
    last = start = area.scrollLeft
    elapsed = 0
    previous = performance.now()
    moving = true
    frame.update(update, true)
  }

  area.addEventListener('wheel', wheel, { ...options, passive: false })
  for (const type of ['pointerdown', 'keydown', 'focusin']) area.addEventListener(type, stop, options)
  reduced.addEventListener('change', finish, options)
  return {
    stop,
    dispose() {
      stop()
      events.abort()
    },
  }
}
