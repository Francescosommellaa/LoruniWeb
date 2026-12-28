/// <reference types="vite/client" />
import { useId, useLayoutEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { preload } from 'react-dom'
import { cancelFrame, frame } from 'motion'
import rest from './cursor-rest.svg?no-inline'
import hover from './cursor-hover.svg?no-inline'
import press from './cursor-press.svg?no-inline'
import text from './cursor-text.svg?no-inline'
import image from './cursor-image.svg?no-inline'
import card from './cursor-card.svg?no-inline'
import link from './cursor-link.svg?no-inline'
import drag from './cursor-drag.svg?no-inline'
import disabled from './cursor-disabled.svg?no-inline'
import { track, usePointerEffects } from './pointer-surface'
import './cursor.css'

export const cursorAssets = { rest, hover, press, text, image, card, link, drag, disabled }
const cursors = Object.fromEntries(Object.entries(cursorAssets).map(([name, src]) =>
  [`--cursor-${name}`, `url("${src}") 16 16`])) as CSSProperties

// Only refraction settles. The native hotspot never depends on a frame callback.
function refract(lens: HTMLElement, map: SVGFEDisplacementMapElement) {
  const host = lens.parentElement!
  let x = 0, y = 0, last = 0, speed = 0, power = 0
  function settle() {
    const t = Math.min(1, (performance.now() - last) / 180)
    map.scale.baseVal = power + speed * 5 * (1 - t) ** 2
    if (t >= 1) cancelFrame(settle)
  }
  function hide() {
    cancelFrame(settle)
    last = 0
    lens.hidden = true
  }
  // Rasterize the filter during entry. A real gesture takes over immediately.
  lens.hidden = false
  const warmup = window.setTimeout(() => {
    if (!last) lens.hidden = true
  }, 210)
  const stop = track(host, event => {
    const rect = host.getBoundingClientRect()
    const left = event.clientX - rect.left
    const top = event.clientY - rect.top
    if (left < 0 || top < 0 || left >= rect.width || top >= rect.height) return hide()
    const now = performance.now()
    const kind = getComputedStyle(event.target as Element).getPropertyValue('--gesture').trim()
    speed = last ? Math.min(1, Math.hypot(left - x, top - y) / Math.max(4, now - last)) : 0
    power = kind === 'text' ? 5 : kind === 'press' ? 8 : kind === 'image' ? 15 : 11
    x = left
    y = top
    last = now
    lens.dataset.gesture = kind
    lens.style.transform = `translate3d(${x - 16}px,${y - 16}px,0)`
    lens.hidden = false
    frame.update(settle, true)
  }, hide)
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  host.addEventListener('pointerleave', hide, options)
  host.addEventListener('keydown', hide, options)
  window.addEventListener('scroll', hide, { ...options, capture: true })
  window.addEventListener('resize', hide, options)
  return () => {
    window.clearTimeout(warmup)
    events.abort()
    stop()
    cancelFrame(settle)
  }
}

function Lens() {
  const id = useId()
  const layer = useRef<HTMLSpanElement>(null)
  const map = useRef<SVGFEDisplacementMapElement>(null)
  useLayoutEffect(() => refract(layer.current!, map.current!), [])
  return <>
    <svg className="cursor-optics" aria-hidden="true">
      <defs>
        <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Crossed red/green ramps displace the real backdrop toward the centre.
              Only the map is softened. SourceGraphic stays sharp. */}
          <feFlood x="0%" y="0%" width="50%" height="100%" floodColor="red" result="horizontal" />
          <feFlood x="0%" y="0%" width="100%" height="50%" floodColor="lime" result="vertical" />
          <feBlend in="horizontal" in2="vertical" mode="screen" result="axes" />
          <feFlood floodColor="black" />
          <feBlend in="axes" mode="screen" />
          <feGaussianBlur stdDeviation="10" edgeMode="duplicate" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="11" xChannelSelector="R" yChannelSelector="G" ref={map} />
        </filter>
      </defs>
    </svg>
    <span ref={layer} hidden aria-hidden="true" className="cursor-lens" style={{ backdropFilter: `url("#${id}")` }} />
  </>
}

export function Cursor({ enabled, style, children, ...props }: ComponentProps<'div'> & { enabled: boolean }) {
  const available = usePointerEffects()
  const active = enabled && available
  if (active) {
    for (const href of Object.values(cursorAssets)) preload(href, { as: 'image' })
  }
  return <div {...props} data-cursor={active || undefined} style={{ ...style, ...cursors }}>
    {children}
    {active && <Lens />}
  </div>
}
