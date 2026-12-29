import './elastic-choice.css'

export type ChoiceSize = 'compact' | 'default' | 'touch' | 'large'

// Restart the same CSS animation from its visible scale, including mid-rebound.
// CSS can cancel it immediately on press or on a live preference change.
export function rebound(indicator: HTMLElement) {
  indicator.style.setProperty('--from-scale', getComputedStyle(indicator).scale)
  restartElastic(indicator, 'elastic-bounce')
}

export function restartElastic(indicator: HTMLElement, name: 'elastic-bounce' | 'switch-snap') {
  indicator.dataset.bounce = ''
  const matches = (a: Animation) => a instanceof CSSAnimation && a.animationName === name
  const bounce = indicator.getAnimations().find(matches)
  if (!bounce) {
    delete indicator.dataset.bounce
    return
  }
  bounce.currentTime = 0
  bounce.play()
  const clear = () => {
    if (!indicator.getAnimations().some(matches)) delete indicator.dataset.bounce
  }
  bounce.finished.then(clear, clear)
}
