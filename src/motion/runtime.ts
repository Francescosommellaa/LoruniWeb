// Keep queries lazy for server rendering and statically generated pages.
const reduced = '(prefers-reduced-motion: reduce)'
const enabled = '(prefers-reduced-motion: no-preference)'
const colors = '(forced-colors: none)'
const hover = '(hover: hover) and ' + enabled

export const motionMedia = {
  reduced,
  static: reduced + ', (forced-colors: active)',
  visual: enabled + ' and ' + colors,
  hover,
  hoverVisual: hover + ' and ' + colors,
  fine: '(pointer: fine) and (not (any-pointer: coarse)) and ' + hover + ' and ' + colors,
}

// Native timers and canvas rendering use milliseconds. CSS owns its own timeline.
export const motion = {
  cursor: 168,
  smoke: { intensity: 80, blur: 3, spread: 100, duration: 850 },
  wheel: 180,
  tooltip: { enter: 150, leave: 100 },
  copy: 900,
  themeFallback: 180,
}

// Let CSS reverse. A superseded listener must never remove the new content.
export function afterFade(node: Element | null, done: () => void) {
  const fade = node?.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === 'opacity')
  if (!fade) return done()
  fade.addEventListener('finish', done)
  fade.addEventListener('cancel', done)
  return () => {
    fade.removeEventListener('finish', done)
    fade.removeEventListener('cancel', done)
  }
}

// Repeat this instance only. A change to reduced motion cancels it permanently.
export function repeatOnEntry(node: HTMLElement | SVGElement) {
  const [animation] = node.getAnimations()
  animation?.effect?.updateTiming({ iterations: Infinity })
  node.style.animationIterationCount = '0'
  return animation
}
