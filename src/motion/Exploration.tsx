import { useLayoutEffect, useRef } from 'react'
import { nearestChoice } from './selection'

function align(marker: HTMLElement, row: HTMLElement) {
  marker.style.height = row.offsetHeight + 'px'
  marker.style.transform = 'translateY(' + row.offsetTop + 'px)'
}

// The list scrolls as a unit. Measure layout, never the animated popover transform.
export function Exploration({ activeId, open = true, options = false }: {
  activeId?: string
  open?: boolean
  options?: boolean
}) {
  const band = useRef<HTMLSpanElement>(null)
  const target = useRef<HTMLElement | null>(null)
  const pointer = useRef(false)
  const exit = useRef<Animation[] | null>(null)

  function hide() {
    exit.current = null
    target.current = null
    const marker = band.current
    if (marker) {
      marker.hidden = true
      marker.style.removeProperty('opacity')
    }
  }

  function leave() {
    const marker = band.current
    const row = target.current
    if (!pointer.current || !marker || !row || exit.current) return
    const choice = nearestChoice(marker.parentElement!, row)
    if (choice) align(marker, choice)
    else marker.style.opacity = '0'

    // Let CSS reverse from the current frame on re-entry. A superseded exit
    // must never hide the new hover, even when it returns to the same row.
    const motion = marker.getAnimations().filter(a =>
      a instanceof CSSTransition && (choice ? a.transitionProperty !== 'opacity' : a.transitionProperty === 'opacity'))
    if (!motion.length) return hide()
    exit.current = motion
    void Promise.allSettled(motion.map(a => a.finished)).then(() => {
      if (exit.current === motion) hide()
    })
  }

  function show(row: HTMLElement | null, mouse: boolean) {
    pointer.current = mouse
    if (!row) return mouse ? leave() : hide()
    if (row === target.current && !exit.current) return
    exit.current = null
    target.current = row
    place()
  }

  function place() {
    const marker = band.current
    if (!marker || exit.current) return
    const row = target.current
    if (!row || !row.isConnected || row.matches('[aria-disabled="true"]')) return hide()
    const list = marker.parentElement!
    const style = getComputedStyle(list)
    marker.style.removeProperty('opacity')
    marker.style.left = style.paddingLeft
    marker.style.right = style.paddingRight
    if (marker.hidden) {
      const nearest = nearestChoice(list, row)
      marker.toggleAttribute('data-appear', !nearest)
      // Read offsets and set both dimensions while hidden. A layout read after
      // display:none would commit translateY(0) before the selected row.
      align(marker, nearest ?? row)
      marker.hidden = false
      if (nearest && nearest !== row) void marker.offsetHeight
    }
    align(marker, row)
  }

  useLayoutEffect(() => {
    show(open && activeId ? document.getElementById(activeId) : null, false)
  }, [open, activeId])

  useLayoutEffect(() => {
    if (!open) return
    const list = band.current!.parentElement!
    if (options) list.querySelector('.select-confirm')?.remove()
    const observer = new ResizeObserver(place)
    observer.observe(list)

    const controller = new AbortController()
    const { signal } = controller
    const item = options ? '[role="option"]:not([aria-disabled="true"])' : 'a[href]:not([aria-disabled="true"])'
    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
      const row = event.target.closest<HTMLElement>(item)
      show(row && list.contains(row) ? row : null, true)
    }
    list.addEventListener('pointermove', follow, { signal })
    list.addEventListener('pointerover', event => { if (pointer.current) follow(event) }, { signal })
    list.addEventListener('pointerleave', leave, { signal })
    list.addEventListener('pointercancel', leave, { signal })
    if (!options) {
      // A closed popover or a committed link must not retain an unfinished hover.
      list.addEventListener('click', hide, { signal })
      list.closest('[popover]')?.addEventListener('beforetoggle', hide, { signal })
    }
    return () => {
      controller.abort()
      observer.disconnect()
      hide()
    }
  }, [open, options])

  return <span ref={band} className={options ? "motion-highlight select-highlight" : "motion-highlight"} aria-hidden="true" hidden />
}
