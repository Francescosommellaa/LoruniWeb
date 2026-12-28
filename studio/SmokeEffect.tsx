import { useId, useLayoutEffect, useRef } from 'react'
import { cancelFrame, frame } from 'motion'
import { track, usePointerEffects } from './pointer-surface'
import './smoke.css'

export function Cursor() {
  const ref = useRef<HTMLSpanElement>(null)
  const enabled = usePointerEffects()
  useLayoutEffect(() => {
    const dot = ref.current
    if (!dot) return
    const host = dot.parentElement!
    return track(dot, (x, y, event) => {
      dot.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`
      dot.dataset.state = event.buttons & 1 ? 'press' :
        (event.target as Element).closest('button:enabled, a[href]') ? 'hover' : 'rest'
      host.classList.add('cursor-live')
    }, () => host.classList.remove('cursor-live'))
  }, [enabled])
  return enabled ? <span className="smoke-cursor" aria-hidden="true" ref={ref} /> : null
}

const profiles = {
  Velo: { frequency: '.008 .02', bend: 36, drift: .14, tint: '1 .85 .72', smear: 1.8, fold: 38 },
  Vortice: { frequency: '.012 .013', bend: 96, drift: 1.7, tint: '.93 .75 .68', smear: .4, fold: 86 },
  Brace: { frequency: '.005 .028', bend: 58, drift: -.36, tint: '1 .36 .08', smear: 1.2, fold: 24 },
}
export type SmokeMode = keyof typeof profiles
export type SmokeSettings = { intensity: number, blur: number, spread: number, duration: number }

function animateField(layer: HTMLElement, profile: typeof profiles[SmokeMode], intensity: number, duration: number, spread: number) {
  let x = 0, y = 0, vx = 0, vy = 0, time = 0, angle = 0
  let button: HTMLElement | null = null
  function releaseButton() {
    button?.style.removeProperty('--smoke-level')
    button?.style.removeProperty('--smoke-point')
    button = null
  }
  const clear = () => {
    cancelFrame(draw)
    releaseButton()
    time = vx = vy = 0
    layer.hidden = true
  }
  // Warm the backdrop during page entrance, before replacing the native pointer.
  let sample: number | undefined
  if (!layer.style.transform) {
    layer.style.transform = 'translate3d(50%,40%,0) rotate(.2rad) scale(1.3,.8)'
    layer.style.opacity = '.004'
    layer.hidden = false
    sample = window.setTimeout(() => { if (!time) layer.hidden = true }, 210)
  }
  function draw() {
    const now = performance.now()
    const t = Math.max(0, now - time) / duration
    if (t >= 1) return clear()
    const strength = 1 - t * t * (3 - 2 * t)
    const speed = Math.min(1, Math.hypot(vx, vy) / 1.6)
    // Turn the field, never the hotspot. A reversal shortens the wake before it opens again.
    const heading = Math.atan2(vy, vx)
    const delta = heading - angle
    angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * .24
    const stretch = speed * strength
    const scale = spread / 100 * (1 + t * .3)
    const offset = 30 * stretch
    const left = x - Math.cos(heading) * offset
    const top = y - Math.sin(heading) * offset - 26 * t
    const turn = angle + profile.drift * (t + .45 * Math.sin(now / 325))
    layer.style.transform = `translate3d(${left}px,${top}px,0) translate(-50%,-50%) rotate(${turn}rad) scale(${scale * (1 + stretch * .65)},${scale * (1 - stretch * .22)})`
    const level = String(intensity / 100 * strength * (.62 + speed * .38))
    layer.style.opacity = level
    button?.style.setProperty('--smoke-level', level)
  }
  const stop = track(layer, (left, top, event) => {
    const now = performance.now()
    const dt = Math.max(6, now - time)
    const weight = dt > 100 ? 1 : .45
    vx += ((time ? (left - x) / dt : 0) - vx) * weight
    vy += ((time ? (top - y) / dt : 0) - vy) * weight
    const target = (event.target as Element).closest<HTMLElement>('.loruni-button:enabled:not([aria-disabled])')
    if (target !== button) releaseButton()
    button = target
    if (button) {
      const bounds = button.getBoundingClientRect()
      button.style.setProperty('--smoke-point', `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`)
    }
    x = left
    y = top
    time = now
    layer.hidden = false
    frame.update(draw, true)
  }, clear, true)
  return () => {
    window.clearTimeout(sample)
    stop()
  }
}

export function SmokeEffect({ mode, settings }: { mode: SmokeMode, settings: SmokeSettings }) {
  const enabled = usePointerEffects()
  const field = useRef<HTMLSpanElement>(null)
  const id = useId()
  const profile = profiles[mode]
  const { intensity, blur, spread, duration } = settings
  useLayoutEffect(() => {
    const layer = field.current
    if (!layer || !intensity) return
    return animateField(layer, profile, intensity, duration, spread)
  }, [enabled, profile, intensity, duration, spread])

  if (!enabled || !intensity) return null
  const [r, g, b] = profile.tint.split(' ')
  return (
    <>
      <svg className="smoke-filter" aria-hidden="true">
        <defs>
          <filter id={id} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={profile.frequency} numOctaves="2" seed="12" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={profile.bend} xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation={`${blur * profile.smear} ${blur * .48}`} result="surface" />
            <feDisplacementMap in="noise" in2="noise" scale={profile.fold} xChannelSelector="G" yChannelSelector="R" />
            <feColorMatrix values={`0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 1 0 0`} />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0 0 .02 .14 .03 .66 .17 .05 .02 .08 .36 .08 .04 0 0 0" />
            </feComponentTransfer>
            <feBlend in2="surface" mode="normal" />
          </filter>
        </defs>
      </svg>
      <span className="smoke-field" aria-hidden="true" hidden ref={field}
        style={{ backdropFilter: `url("#${id}") saturate(${mode === 'Brace' ? 1.75 : 1.25})` }} />
    </>
  )
}
