import { useEffectEvent, useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import type { SliderProps } from './Slider'

const adjust = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

export function useSliderInput(
  { form, disabled, onKeyDown, onKeyUp, onBlur, previewReset }:
    Pick<SliderProps, 'form' | 'disabled' | 'onKeyDown' | 'onKeyUp' | 'onBlur'> & { previewReset?: (n: number) => void },
  onValueCommit?: (n: number) => void, onReset?: (input: HTMLInputElement) => void,
  position?: number,
) {
  const input = useRef<HTMLInputElement>(null)
  const thumb = useRef<HTMLSpanElement>(null)
  const keyboard = useRef(false)
  const pending = useRef<number | null>(null)

  useLayoutEffect(() => {
    if (!disabled) return
    keyboard.current = false
    pending.current = null
    delete input.current!.dataset.press
    delete thumb.current!.dataset.bounce
  }, [disabled])

  // Pointer changes to a free pair must leave the native reset value intact.
  useLayoutEffect(() => {
    const field = input.current!
    if (position !== undefined && field.valueAsNumber !== position) field.value = String(position)
  }, [position])

  function finishKeys() {
    keyboard.current = false
    const next = pending.current
    pending.current = null
    if (next !== null && !input.current?.matches(':disabled')) onValueCommit?.(next)
  }

  const commit = useEffectEvent(() => {
    const field = input.current!
    if (field.matches(':disabled')) return
    if (keyboard.current) pending.current = field.valueAsNumber
    else onValueCommit?.(field.valueAsNumber)
  })
  const preview = useEffectEvent((field: HTMLInputElement) => {
    if (!previewReset) return
    // Apply min, max and step without writing to the live input.
    const initial = field.cloneNode() as HTMLInputElement
    initial.value = field.defaultValue
    previewReset(initial.valueAsNumber)
  })
  const restore = useEffectEvent((event: Event) => {
    const field = input.current
    if (!field) return
    if (event.defaultPrevented) return previewReset?.(field.valueAsNumber)
    pending.current = null
    keyboard.current = false
    onReset?.(field)
  })
  useLayoutEffect(() => {
    const field = input.current!
    const owner = field.form
    let frame: number
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || input.current !== field || field.form !== owner) return
        cancelAnimationFrame(frame)
        // A reset button can run microtasks before the default action. Preview
        // only the visual value until the browser has finished dispatching.
        if (event.eventPhase === Event.NONE) return flushSync(() => restore(event))
        flushSync(() => preview(field))
        frame = requestAnimationFrame(() => {
          if (field.form === owner) flushSync(() => restore(event))
        })
      })
    }
    // React onChange follows input. Native change ends a pointer gesture.
    field.addEventListener('change', commit)
    owner?.addEventListener('reset', reset)
    return () => {
      cancelAnimationFrame(frame)
      field.removeEventListener('change', commit)
      owner?.removeEventListener('reset', reset)
    }
  }, [form])

  const keys: Pick<SliderProps, 'onKeyDown' | 'onKeyUp' | 'onBlur'> = {
    onKeyDown: event => {
      onKeyDown?.(event)
      if (!event.defaultPrevented && adjust.has(event.key)) keyboard.current = true
    },
    onKeyUp: event => {
      if (adjust.has(event.key)) finishKeys()
      onKeyUp?.(event)
    },
    onBlur: event => {
      finishKeys()
      onBlur?.(event)
    },
  }
  return { input, thumb, keys, finishKeys }
}
