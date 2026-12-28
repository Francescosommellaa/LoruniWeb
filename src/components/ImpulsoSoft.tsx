import { useLayoutEffect } from 'react'
import './ImpulsoSoft.css'

// Arm once per focus acquisition. A preference change can cancel a pulse
// in CSS, but switching back must not replay it on the still-focused control.
export function ImpulsoSoft() {
  useLayoutEffect(() => {
    let active: { target: Element, pulse: Animation } | undefined
    function stop() {
      active?.target.removeAttribute('data-impulso-soft')
      active = undefined
    }
    function focus(event: FocusEvent) {
      stop()
      const el = event.target
      if (!(el instanceof Element) ||
          !el.matches(':focus-visible, :read-write') || el.matches('html, body, main, .pm__title, .cm__title')) return
      const target = el.matches('.section__toggle') ? el.parentElement?.querySelector('.toggle__icon') : el
      if (!target) return
      target.setAttribute('data-impulso-soft', '')
      const pulse = target.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'impulso-soft')
      if (!pulse) return target.removeAttribute('data-impulso-soft')
      pulse.id = 'impulso-soft'
      active = { target, pulse }
      // A late cancellation must not clear a newer pulse on the same element.
      const release = () => {
        if (active?.pulse === pulse) stop()
      }
      pulse.finished.then(release, release)
    }
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', stop)
    return () => {
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', stop)
      stop()
    }
  }, [])
  return null
}
