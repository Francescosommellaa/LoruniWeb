import { useLayoutEffect, useRef } from 'react'
import './target-line.css'

// Free-width links use their measured rectangles, grid tabs use useSectionLine.
export function useTargetLine(target: HTMLElement | null) {
  const indicator = useRef<HTMLSpanElement>(null)
  const position = useRef('')

  useLayoutEffect(() => {
    const line = indicator.current!
    if (!target) return
    const align = (animate: boolean) => {
      const { left, width } = target.getBoundingClientRect()
      const x = left - target.parentElement!.getBoundingClientRect().left
      const transform = `translateX(${x}px) scaleX(${width})`
      if (transform === position.current) return
      position.current = transform
      line.classList.toggle('moving', animate)
      line.style.transform = transform
    }
    align(Number(getComputedStyle(line).opacity) > 0)
    const observer = new ResizeObserver(() => align(false))
    observer.observe(target.parentElement!)
    observer.observe(target)
    return () => observer.disconnect()
  }, [target])

  return indicator
}
