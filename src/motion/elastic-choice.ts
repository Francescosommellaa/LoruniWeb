import type { HTMLAttributes, SyntheticEvent } from 'react'
import '../components/elastic-choice.css'

export type ChoiceSize = 'compact' | 'default' | 'touch' | 'large'

// Touch browsers can keep :active on the label after the finger is up.
function release(event: SyntheticEvent<HTMLDivElement>) {
  delete event.currentTarget.dataset.press
}

export const choicePress = {
  onPointerDown(event) {
    if (!event.isPrimary || event.button !== 0 || event.defaultPrevented) return
    if (event.target instanceof Element && event.target.closest('label:has(input:enabled)')) {
      event.currentTarget.dataset.press = 'pointer'
    }
  },
  onPointerUp: release,
  onPointerCancel: release,
  onLostPointerCapture: release,
  onPointerLeave(event) { if (event.currentTarget.dataset.press === 'pointer') release(event) },
  onKeyDown(event) {
    if (event.key === ' ' && !event.defaultPrevented) event.currentTarget.dataset.press = 'keyboard'
  },
  onKeyUp(event) { if (event.key === ' ') release(event) },
  onBlur(event) { if (event.currentTarget.dataset.press === 'keyboard') release(event) },
} satisfies HTMLAttributes<HTMLDivElement>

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
  // Only this instance gets a cycle. If CSS cancels and recreates it before
  // the finished promise settles, the replacement has zero iterations.
  indicator.dataset.bounce = 'running'
  // Commit the CSS fallback before sampling the first frame of the real gesture.
  indicator.getAnimations()
  bounce.effect?.updateTiming({ iterations: 1 })
  bounce.currentTime = 0
  bounce.play()
  const clear = () => {
    if (!indicator.getAnimations().some(matches)) delete indicator.dataset.bounce
  }
  bounce.finished.then(clear, clear)
}
