// Opposite arrows can interrupt the same rail. Only the latest destination
// should finish when reduced motion changes mid-scroll.
const activeScrolls = new WeakMap<HTMLElement, { controller: AbortController, left: number }>()

export function scrollPage(area: HTMLElement) {
  const pending = activeScrolls.get(area)
  const left = pending && !pending.controller.signal.aborted ? pending.left : area.scrollLeft
  return Math.round(left / area.clientWidth)
}

export function scrollToStep(area: HTMLElement, left: number) {
  activeScrolls.get(area)?.controller.abort()
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const finish = () => area.scrollTo({ left, behavior: 'instant' })
  if (motion.matches) {
    finish()
    return null
  }
  const controller = new AbortController()
  activeScrolls.set(area, { controller, left })
  const stop = () => controller.abort()
  const options = { signal: controller.signal, once: true }
  // A queued scrollend can belong to the previous step, even after the
  // next keypress. Keep the current target until it actually arrives.
  area.addEventListener('scrollend', () => {
    const target = Math.max(0, Math.min(left, area.scrollWidth - area.clientWidth))
    if (Math.abs(area.scrollLeft - target) < 1) stop()
  }, { signal: controller.signal })
  for (const event of ['wheel', 'pointerdown', 'keydown']) area.addEventListener(event, stop, options)
  motion.addEventListener('change', finish, options)
  area.scrollTo({ left, behavior: 'smooth' })
  return controller
}
