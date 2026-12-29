import { restartElastic } from './elastic-choice'

// A second activation can land after the last frame but before finished
// removes the attribute. Flush that stale rule so the next run starts.
export function stillMoving(part: HTMLElement) {
  if (!part.hasAttribute('data-bounce')) return false
  if (part.getAnimations().some(a => a instanceof CSSAnimation)) return true
  delete part.dataset.bounce
  part.getAnimations()
  return false
}

export function snapSwitch(track: HTMLElement, previous: number, next: number) {
  // The selection has changed. Sample an interrupted snap before
  // changing its endpoint, otherwise start at the previous resting side.
  const from = stillMoving(track)
    ? getComputedStyle(track).getPropertyValue('--switch-position')
    : String(previous)
  track.style.setProperty('--switch-from', from)
  track.style.setProperty('--switch-end', String(next))
  restartElastic(track, 'switch-snap')
}
