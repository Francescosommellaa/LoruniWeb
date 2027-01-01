import { motion } from '../../motion/runtime'
import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { cancelFrame, frame } from 'motion'
import { useSceneMotion } from './pointer-surface'
import './smoke.css'

export type SmokeSettings = { intensity: number, blur: number, spread: number, duration: number }
type Sample = { x: number, y: number, time: number, dx: number, dy: number, speed: number, length: number, arc: number }

// Integrate along distance, independent of the mouse polling rate. Each part of
// the path keeps its own direction and lifetime, even after a reversal.
function animateField(canvas: HTMLCanvasElement, { intensity, blur, duration, spread }: SmokeSettings) {
  const host = canvas.parentElement!
  const context = canvas.getContext('2d')
  if (!context) return
  const ctx = context
  const path: Sample[] = []
  let previous: PointerEvent | null = null
  let drawing: Element | null = null
  let skipVideoClick = false
  let scale = 0, arc = 0
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0
  let density: Float32Array, pixels: ImageData

  function stop() {
    drawing?.removeAttribute('data-drawing')
    drawing = null
    previous = null
  }
  function clear() {
    cancelFrame(draw)
    path.length = 0
    stop()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  function resize() {
    const ratio = Math.min(.625, 520 / host.clientWidth, 340 / host.clientHeight)
    const w = Math.max(1, Math.round(host.clientWidth * ratio))
    const h = Math.max(1, Math.round(host.clientHeight * ratio))
    if (scale === ratio && canvas.width === w && canvas.height === h) return
    clear()
    scale = ratio
    canvas.width = w
    canvas.height = h
    density = new Float32Array(w * h)
    pixels = new ImageData(w, h)
    // Allocate the transparent layer before the first gesture.
    ctx.putImageData(pixels, 0, 0)
  }
  // Only an explicitly equipped media frame can host smoke. Hit-test again
  // during touch capture so that crossing text or a control ends the stroke.
  function mediaAt(event: PointerEvent) {
    const target = document.elementFromPoint(event.clientX, event.clientY)
    if (!target || target.closest('a, button, [role="button"], [contenteditable]')) return null
    if (Math.min(host.clientWidth, host.clientHeight) < 128) return null
    if (target.parentElement === host && target instanceof HTMLVideoElement &&
      Math.min(target.clientWidth, target.clientHeight) >= 128) return target
    if (target.parentElement === host && target instanceof HTMLImageElement && target.naturalWidth &&
      target.clientWidth >= host.clientWidth && target.clientHeight >= host.clientHeight) return target
    if (target === host && host.matches('[data-image]') && host.querySelector(':scope > svg[role="img"]')) return host
    return null
  }
  function start(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0 || !['mouse', 'touch'].includes(event.pointerType)) return
    skipVideoClick = false
    const media = mediaAt(event)
    if (!media) return
    previous = event
    // On still images a press can already advertise drawing. No ink until movement.
    if (!(media instanceof HTMLVideoElement)) {
      drawing = media
      media.setAttribute('data-drawing', '')
    }
  }
  function finish(event: PointerEvent) {
    if (previous?.pointerId === event.pointerId) stop()
  }
  function move(event: PointerEvent) {
    const from = previous
    if (!from || event.pointerId !== from.pointerId) return
    if (!(event.buttons & 1)) return finish(event)
    const media = mediaAt(event)
    if (!media || (drawing && drawing !== media)) return stop()
    const vx = event.clientX - from.clientX, vy = event.clientY - from.clientY
    const distance = Math.hypot(vx, vy)
    if (!distance || (!drawing && distance < 5)) return
    if (!drawing) {
      drawing = media
      drawing.setAttribute('data-drawing', '')
      skipVideoClick = true
    }
    previous = event
    const rect = host.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX >= rect.right ||
        event.clientY < rect.top || event.clientY >= rect.bottom) return finish(event)
    const dt = Math.max(1, event.timeStamp - from.timeStamp)
    const speed = Math.min(1, distance / (dt * 1.6))
    const steps = Math.ceil(distance / 5)
    const length = distance / steps
    const now = performance.now()
    if (!path.length) frame.update(draw, true)
    for (let i = 0; i < steps; i++) {
      const t = (i + .5) / steps
      arc += length
      path.push({
        x: from.clientX - rect.left + t * vx, y: from.clientY - rect.top + t * vy,
        dx: vx / distance, dy: vy / distance, time: now - (1 - t) * Math.min(dt, 40),
        speed, length, arc,
      })
    }
    if (path.length > 960) path.splice(0, path.length - 960)
  }

  // Overlapping compact kernels integrate into one continuous density field.
  // Narrow folds travel across the broader plume as it rises.
  function deposit(x: number, y: number, radius: number, mass: number) {
    const w = canvas.width
    const left = Math.max(0, Math.floor(x - radius)), right = Math.min(w, Math.ceil(x + radius))
    const top = Math.max(0, Math.floor(y - radius)), bottom = Math.min(canvas.height, Math.ceil(y + radius))
    x0 = Math.min(x0, left)
    y0 = Math.min(y0, top)
    x1 = Math.max(x1, right)
    y1 = Math.max(y1, bottom)
    const inv = 1 / (radius * radius)
    for (let j = top; j < bottom; j++) {
      const row = 1 - (j - y) * (j - y) * inv
      for (let i = left; i < right; i++) {
        const f = row - (i - x) * (i - x) * inv
        if (f > 0) density[j * w + i] += mass * f * f * f
      }
    }
  }

  function draw() {
    const now = performance.now()
    const first = path.findIndex(s => now - s.time < duration)
    if (first < 0) {
      cancelFrame(draw)
      path.length = 0
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      return
    }
    if (first) path.splice(0, first)
    density.fill(0)
    const w = canvas.width, h = canvas.height
    // Collect the bounds of the live kernels, including their soft edges.
    x0 = w
    y0 = h
    x1 = y1 = 0
    const size = spread / 100
    for (const s of path) {
      const t = (now - s.time) / duration
      const strength = 1 - t * t * (3 - 2 * t)
      const width = (16 + 17 * s.speed) * (1 + t * .3) * size
      const mass = (.62 + .38 * s.speed) * strength * s.length / width
      const phase = s.arc * .038 + t * 5
      const curl = width * (.09 + t * (.45 + s.speed)) * (Math.sin(phase) + .5 * Math.sin(phase * 1.83))
      const x = s.x + s.dx * s.speed * 22 * t
      const y = s.y + s.dy * s.speed * 22 * t - 26 * t
      const fold = (offset: number, radius: number, weight: number) =>
        deposit((x - s.dy * offset) * scale, (y + s.dx * offset) * scale, radius * scale, weight * mass)
      fold(curl * .5, width * 1.45 + blur, .38)
      fold(curl, width * .32 + blur * .7, 1.65 / (1 + blur * .075))
      fold(-curl * .83, width * .19 + blur, 1.52 / (1 + blur * .12))
    }

    // Warp the field, not the artwork. Crossed waves fold the wisps together.
    // The alpha limit keeps even overlapping passes translucent.
    const time = now * .001
    const warp = size * scale * (11.5 - blur * .5)
    for (let j = y0; j < y1; j++) {
      const y = j / scale
      const a = Math.sin(y * .084 + time) + .48 * Math.sin(y * .148 - time * 2)
      const b = Math.cos(y * .049 - time * 1.6)
      for (let i = x0; i < x1; i++) {
        const index = j * w + i
        const base = density[index]
        if (base < .001) {
          pixels.data[index * 4 + 3] = 0
          continue
        }
        const x = i / scale
        const u = Math.sin(x * .063 + a * 1.7 + time * 1.3)
        const v = Math.cos(x * .127 - y * .081 + b * 2.7 + u - time * 2)
        const px = Math.min(w - 1, Math.max(0, i + warp * (a + v * .44)))
        const py = Math.min(h - 1, Math.max(0, j + warp * (u + b * .6 + v * .55)))
        const left = Math.floor(px), top = Math.floor(py)
        const row = top * w + left, next = Math.min(top + 1, h - 1) * w + left
        const step = left < w - 1 ? 1 : 0
        const xMix = px - left, yMix = py - top
        const upper = density[row] * (1 - xMix) + density[row + step] * xMix
        const lower = density[next] * (1 - xMix) + density[next + step] * xMix
        const warped = upper * (1 - yMix) + lower * yMix
        const d = (base * .18 + warped * .82) * Math.min(1, base * 50)
        // White in difference mode vanishes on 50% gray. Ease from gray
        // filaments to a white core so their contrast never vanishes together.
        const t = Math.min(1, Math.max(0, (d - .1) / .2))
        const tone = 128 + 127 * t * t * (3 - 2 * t)
        const offset = index * 4
        pixels.data[offset] = pixels.data[offset + 1] = pixels.data[offset + 2] = tone
        pixels.data[offset + 3] = intensity * 1.85 * d / (.85 + d)
      }
    }
    ctx.clearRect(0, 0, w, h)
    ctx.putImageData(pixels, 0, 0, x0, y0, x1 - x0, y1 - y0)
  }

  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  host.addEventListener('pointerdown', start, options)
  host.addEventListener('pointermove', move, options)
  host.addEventListener('click', event => {
    if (!skipVideoClick || !event.detail || !(event.target instanceof HTMLVideoElement)) return
    skipVideoClick = false
    event.stopPropagation()
  }, { ...options, capture: true })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'] as const) {
    host.addEventListener(type, finish, options)
  }
  window.addEventListener('blur', clear, options)
  document.addEventListener('visibilitychange', clear, options)
  const observer = new ResizeObserver(resize)
  resize()
  observer.observe(host)
  return () => {
    observer.disconnect()
    events.abort()
    clear()
  }
}

const defaults = motion.smoke

export function SmokePhoto({ src, alt, style }: { src: string, alt: string, style: CSSProperties }) {
  return <span className="smoke-photo" style={style}>
    <img src={src} alt={alt} draggable={false} />
    <SmokeEffect />
  </span>
}

export function SmokeEffect({ settings = defaults }: { settings?: SmokeSettings }) {
  const enabled = useSceneMotion() && 'CanvasRenderingContext2D' in window
  const field = useRef<HTMLCanvasElement>(null)
  const { intensity, blur, spread, duration } = settings
  useLayoutEffect(() => {
    const canvas = field.current
    if (canvas && intensity) return animateField(canvas, { intensity, blur, spread, duration })
  }, [enabled, intensity, blur, duration, spread])

  if (!enabled || !intensity) return null
  return <canvas className="smoke-field" aria-hidden="true" ref={field} />
}
