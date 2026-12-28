import { useId, useLayoutEffect, useRef } from 'react'
import { cancelFrame, frame } from 'motion'
import { track, usePointerEffects } from './pointer-surface'
import './smoke.css'

export type SmokeSettings = { intensity: number, blur: number, spread: number, duration: number }

function animateField(layer: HTMLElement, intensity: number, duration: number, spread: number) {
  const host = layer.parentElement!
  let x = 0, y = 0, vx = 0, vy = 0, time = 0, angle = 0, lastFrame = 0
  let pending: PointerEvent | null = null
  let button: HTMLElement | null = null

  function releaseButton() {
    button?.style.removeProperty('--smoke-level')
    button?.style.removeProperty('--smoke-point')
    button = null
  }
  function clear() {
    cancelFrame(draw)
    releaseButton()
    pending = null
    time = lastFrame = vx = vy = angle = 0
    layer.hidden = true
  }
  // Keep the first rasterization in the entrance, even if the first frame is skipped.
  let warmup: number | undefined
  if (!layer.style.transform) {
    layer.style.transform = 'translate(50%,40%) rotate(.2rad) scale(1.3,.8)'
    layer.style.opacity = '.004'
    layer.hidden = false
    warmup = window.setTimeout(() => {
      if (!pending && !lastFrame) layer.hidden = true
    }, 210)
  }
  function sample(event: PointerEvent, now: number) {
    // Read geometry once per paint, before any changes to the field or the button.
    const rect = host.getBoundingClientRect()
    const target = (event.target as Element).closest<HTMLElement>('.loruni-button:enabled:not([aria-disabled])')
    const bounds = target?.getBoundingClientRect()
    const left = event.clientX - rect.left
    const top = event.clientY - rect.top
    const dt = Math.max(1, now - time)
    const weight = 1 - Math.exp(-dt / 25)
    vx += ((time ? (left - x) / dt : 0) - vx) * weight
    vy += ((time ? (top - y) / dt : 0) - vy) * weight
    x = left
    y = top
    time = now
    if (target !== button) releaseButton()
    button = target
    if (button && bounds) {
      button.style.setProperty('--smoke-point', `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`)
    }
  }
  function draw() {
    const now = performance.now()
    if (pending) {
      sample(pending, now)
      pending = null
    }
    const t = (now - time) / duration
    if (t >= 1) return clear()
    const strength = 1 - t * t * (3 - 2 * t)
    const speed = Math.min(1, Math.hypot(vx, vy) / 1.6)
    const heading = Math.atan2(vy, vx)
    const delta = heading - angle
    // Same response at 60 and 120 Hz, including a reversal across the angle seam.
    angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp((lastFrame - now) / 60))
    lastFrame = now
    const stretch = speed * strength
    const scale = spread / 100 * (1 + t * .3)
    const offset = 30 * stretch
    const left = x - Math.cos(heading) * offset
    const top = y - Math.sin(heading) * offset - 26 * t
    const turn = angle + 1.7 * (t + .45 * Math.sin(now / 325))
    layer.style.transform = `translate3d(${left}px,${top}px,0) translate(-50%,-50%) rotate(${turn}rad) scale(${scale * (1 + stretch * .65)},${scale * (1 - stretch * .22)})`
    const level = String(intensity / 100 * strength * (.62 + speed * .38))
    layer.style.opacity = level
    layer.hidden = false
    button?.style.setProperty('--smoke-level', level)
  }
  const stop = track(host, event => {
    pending = event
    if (!lastFrame) frame.update(draw, true)
  }, clear)
  return () => {
    window.clearTimeout(warmup)
    stop()
  }
}

export function SmokeEffect({ settings }: { settings: SmokeSettings }) {
  const enabled = usePointerEffects()
  const field = useRef<HTMLSpanElement>(null)
  const id = useId()
  const { intensity, blur, spread, duration } = settings
  useLayoutEffect(() => {
    const layer = field.current
    if (!layer || !intensity) return
    return animateField(layer, intensity, duration, spread)
  }, [enabled, intensity, duration, spread])

  if (!enabled || !intensity) return null
  return (
    <>
      <svg className="smoke-filter" aria-hidden="true">
        <defs>
          <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".012 .013" numOctaves="2" seed="12" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="96" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation={`${blur * .4} ${blur * .48}`} result="surface" />
            <feDisplacementMap in="noise" in2="noise" scale="86" xChannelSelector="G" yChannelSelector="R" />
            <feColorMatrix values="0 0 0 0 .93 0 0 0 0 .75 0 0 0 0 .68 0 0 1 0 0" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0 0 .02 .14 .03 .66 .17 .05 .02 .08 .36 .08 .04 0 0 0" />
            </feComponentTransfer>
            <feBlend in2="surface" mode="normal" />
          </filter>
        </defs>
      </svg>
      <span className="smoke-field" aria-hidden="true" hidden ref={field}
        style={{ backdropFilter: `url("#${id}") saturate(1.25)` }} />
    </>
  )
}
