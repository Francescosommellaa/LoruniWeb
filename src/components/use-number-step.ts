import { useCallback, useLayoutEffect, useRef, type ButtonHTMLAttributes } from 'react'
import { rebound } from '../motion/elastic-choice'

const holdDelay = 450
const holdInterval = 110

export function useNumberStep(advance: () => void, disabled: boolean, repeat: boolean) {
  const icon = useRef<HTMLSpanElement>(null)
  const timer = useRef<number>(undefined)
  const repeated = useRef(false)
  const latest = useRef(advance)
  useLayoutEffect(() => { latest.current = advance })

  const stop = useCallback(function stop() {
    window.removeEventListener('blur', stop)
    window.clearTimeout(timer.current)
    if (icon.current) delete icon.current.dataset.press
  }, [])

  useLayoutEffect(() => stop, [disabled, repeat, stop])

  function press() {
    stop()
    window.addEventListener('blur', stop)
    repeated.current = false
    const target = icon.current!
    delete target.dataset.bounce
    target.dataset.press = ''
    if (!repeat) return
    function tick() {
      if (!target.hasAttribute('data-press') || target.closest(':disabled, [aria-disabled="true"]')) return stop()
      repeated.current = true
      timer.current = window.setTimeout(tick, holdInterval)
      latest.current()
    }
    timer.current = window.setTimeout(tick, holdDelay)
  }

  function release() {
    if (!icon.current?.hasAttribute('data-press')) return
    rebound(icon.current)
    stop()
  }

  const handlers = {
    onPointerDown(event) {
      if (event.isPrimary && event.button === 0 && !disabled) press()
    },
    onPointerUp: release,
    onPointerCancel: stop,
    onPointerLeave: stop,
    onLostPointerCapture: stop,
    onBlur: stop,
    onContextMenu(event) {
      if (!disabled && repeat) event.preventDefault()
    },
    onKeyDown(event) {
      if (disabled || (event.key !== ' ' && event.key !== 'Enter')) return
      if (event.repeat) event.preventDefault()
      else if (event.key === ' ') press()
      else {
        repeated.current = false
        rebound(icon.current!)
      }
    },
    onKeyUp(event) {
      if (event.key === ' ') release()
    },
    onClick() {
      // A long press already produced its steps. Ignore the final native click.
      if (!disabled && !repeated.current) advance()
      repeated.current = false
    },
  } satisfies ButtonHTMLAttributes<HTMLButtonElement>

  return { icon, handlers }
}
