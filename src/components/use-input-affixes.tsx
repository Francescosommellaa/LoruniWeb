import { useLayoutEffect, type RefObject } from 'react'
import './Input.css'

type Control = { id: string, 'aria-describedby'?: string }

export function useInputAffixes(input: RefObject<HTMLInputElement | null>, prefix?: string, suffix?: string, side?: 'start' | 'end') {
  // Keep the focus outline on the native input. Only fixed text needs measuring.
  useLayoutEffect(() => {
    if (!prefix && !suffix) return
    const field = input.current!
    const parts = field.parentElement!.querySelectorAll<HTMLElement>('.input-affix')
    const measure = () => {
      for (const part of parts) {
        const width = part.getBoundingClientRect().width
        field.style.setProperty('--input-' + part.dataset.side, `calc(${width}px + var(--gap))`)
      }
    }
    const observer = new ResizeObserver(measure)
    for (const part of parts) observer.observe(part)
    measure()
    return () => {
      observer.disconnect()
      field.style.removeProperty('--input-prefix')
      field.style.removeProperty('--input-suffix')
    }
  }, [input, prefix, suffix, side])

  return function affixes({ id, 'aria-describedby': description }: Control) {
    return {
      describedBy: [description, prefix && id + '-prefix', suffix && id + '-suffix'].filter(Boolean).join(' ') || undefined,
      parts: <>
        {prefix && <span id={id + '-prefix'} className="input-affix" data-side="prefix">{prefix}</span>}
        {suffix && <span id={id + '-suffix'} className="input-affix" data-side="suffix">{suffix}</span>}
      </>,
    }
  }
}
