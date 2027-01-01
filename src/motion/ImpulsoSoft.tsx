import { useLayoutEffect } from 'react'
import './ImpulsoSoft.css'

// Arm once per focus acquisition. A preference change can cancel a pulse
// in CSS, but switching back must not replay it on the still-focused control.
export function ImpulsoSoft() {
  useLayoutEffect(() => {
    let active: { target: Element, pulse: Animation } | undefined
    // A native text editor matches :focus-visible even after a mouse click.
    // Track the gesture before a label, popup or embedded button moves focus.
    let pointer = false
    const fields = 'input, textarea, select, [role="combobox"]'
    function release(event: Event) {
      // The label's default action forwards a second click to its control.
      if (event.type === 'click' && event.target instanceof Element) {
        const control = event.target.closest('label')?.control
        if (control && event.target !== control && !control.matches(':disabled')) return
      }
      pointer = false
    }
    function point(event: PointerEvent) {
      pointer = true
      const el = document.activeElement
      if (!el?.matches(fields) || !(event.target instanceof Element)) return
      if (event.target === el || event.target.closest('label')?.control === el ||
        el.closest('.text-input')?.contains(event.target)) {
        stop()
        el.setAttribute('data-field-pointer', '')
      }
    }
    function keyboard(event: KeyboardEvent) {
      pointer = false
      const el = event.target
      if (!(el instanceof Element) || !el.matches('[data-field-pointer]')) return
      // Typing and moving the caret are not focus navigation.
      if (el.matches('input:is([type="checkbox"], [type="radio"], [type="range"]), button, select') ||
        (el.matches('[role="combobox"]') && ['ArrowDown', 'ArrowUp'].includes(event.key))) {
        el.removeAttribute('data-field-pointer')
      }
    }
    function blur(event: FocusEvent) {
      if (event.target instanceof Element) event.target.removeAttribute('data-field-pointer')
      stop()
    }
    function stop() {
      active?.target.removeAttribute('data-impulso-soft')
      active = undefined
    }
    function focus(event: FocusEvent) {
      stop()
      const el = event.target
      if (!(el instanceof Element)) return
      // CookieConsent applies delayed focus to the dialog after showing it.
      // Keep the user's place if they have already reached one of its controls.
      const previous = event.relatedTarget
      if (el.matches('#cc-main .cm, #cc-main .pm') && previous instanceof HTMLElement &&
        el.contains(previous) && previous.matches('button:enabled, input:enabled, a[href]')) {
        previous.focus({ preventScroll: true })
        return
      }
      if (pointer && el.matches(fields)) {
        el.setAttribute('data-field-pointer', '')
        return
      }
      if (!el.matches(':focus-visible, :read-write') || el.matches(
        'html, body, main, .pm__title, .cm__title, [data-focus-entry]',
      )) return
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
    document.addEventListener('pointerdown', point, true)
    document.addEventListener('click', release)
    document.addEventListener('pointercancel', release, true)
    document.addEventListener('keydown', keyboard, true)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', blur)
    return () => {
      document.removeEventListener('pointerdown', point, true)
      document.removeEventListener('click', release)
      document.removeEventListener('pointercancel', release, true)
      document.removeEventListener('keydown', keyboard, true)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', blur)
      document.activeElement?.removeAttribute('data-field-pointer')
      stop()
    }
  }, [])
  return null
}
