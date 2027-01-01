import { motionMedia } from '../motion/runtime'
// Opposite arrows can interrupt the same rail. Only the latest destination
// should finish when reduced motion changes mid-scroll.
const activeScrolls = new WeakMap<HTMLElement, { controller: AbortController, target: number }>()

export function scrollPosition(area: HTMLElement, vertical = false) {
  const pending = activeScrolls.get(area)
  return pending && !pending.controller.signal.aborted ? pending.target : vertical ? area.scrollTop : area.scrollLeft
}

export function scrollPage(area: HTMLElement) {
  return Math.round(scrollPosition(area) / area.clientWidth)
}

export function scrollToStep(area: HTMLElement, target: number, vertical = false) {
  activeScrolls.get(area)?.controller.abort()
  const motion = matchMedia(motionMedia.reduced)
  const position = vertical ? { top: target } : { left: target }
  const finish = () => area.scrollTo({ ...position, behavior: 'instant' })
  if (motion.matches) {
    finish()
    return null
  }
  const controller = new AbortController()
  activeScrolls.set(area, { controller, target })
  const stop = () => controller.abort()
  const options = { signal: controller.signal, once: true }
  // A queued scrollend can belong to the previous step, even after the
  // next keypress. Keep the current target until it actually arrives.
  area.addEventListener('scrollend', () => {
    const limit = vertical ? area.scrollHeight - area.clientHeight : area.scrollWidth - area.clientWidth
    if (Math.abs((vertical ? area.scrollTop : area.scrollLeft) - Math.max(0, Math.min(target, limit))) < 1) stop()
  }, { signal: controller.signal })
  for (const event of ['wheel', 'pointerdown', 'keydown']) area.addEventListener(event, stop, options)
  motion.addEventListener('change', finish, options)
  area.scrollTo({ ...position, behavior: 'smooth' })
  return controller
}
