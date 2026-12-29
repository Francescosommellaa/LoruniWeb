import { cancelFrame, frame } from 'motion'

const { sin, cos, exp } = Math

const width = 192, height = 56
const held = 0.36
const expanded = 0.68
const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)

// Draw the incoming smoke and cut the original surface back out of it.
// Both passes use the same coordinates and the same two rotating currents.
function paintFront(alpha: Uint8ClampedArray, time: number, progress: number, cut: boolean) {
  const spread = progress ** 0.58
  const expansion = Math.max(0, progress - 1)
  const span = cut ? spread + expansion : 1.65 * spread + 0.48 * spread ** 7
  const rise = cut ? spread + expansion : 1.5 * spread
  const settle = cut ? 1 - smooth(clamp(expansion)) : smooth(clamp((1 - progress) / 0.26))
  const left = -0.37 + 0.14 * sin(1.71 * time)
  const right = 0.36 + 0.13 * cos(2.07 * time)
  const crest = (cut ? -0.58 : -0.46) + 0.23 * cos(2.41 * time)
  const trough = (cut ? 0.57 : 0.38) + 0.24 * sin(1.93 * time)
  const roll = 2.8 + 1.8 * sin(2.67 * time)
  const fold = -3.1 + 1.7 * cos(2.23 * time)
  const drift = 0.055 * sin(3.21 * time) + 0.025 * sin(4.7 * time)
  for (let j = 0; j < height; j++) {
    const y = ((2 * j + 1) / height - 1) / rise
    const current = 1 - exp(-10 * y * y)
    const turbulence = cut ? current : 0.85 + 0.35 * current
    for (let i = 0; i < width; i++) {
      const x = ((2 * i + 1) / width - 1) / span
      const a = x - left, b = y - crest
      const angle = turbulence * roll * exp(-12 * a * a - 4 * b * b)
      const u = left + a * cos(angle) - b * sin(angle) / 2
      const v = crest + 2 * a * sin(angle) + b * cos(angle)
      const c = u - right, d = v - trough
      const turn = turbulence * fold * exp(-11 * c * c - 4 * d * d)
      const px = right + c * cos(turn) - d * sin(turn) / 2
      const py = trough + 2 * c * sin(turn) + d * cos(turn)
      const wave = 0.22 * sin(6 * px + 2.5 * time) + 0.13 * sin(10 * px - 1.7 * time)
      const radius = (px - drift) / 0.60
      const depth = (py - wave) / 1.06
      const distance = radius * radius + depth * depth
      const foldDepth = distance - 0.40 - 0.13 * sin(8 * px - 2.8 * time)
      const inner = 0.36 * current * exp(-42 * foldDepth * foldDepth)
      const k = (j * width + i) * 4 + 3
      if (cut) {
        const edge = Math.max(0, (distance - 0.61) / 0.78)
        alpha[k] *= Math.min(1, edge + inner) * settle
      } else {
        // A narrow folded trail inside a diffuse plume. Keep the centre
        // dense enough to read the direction even at compact sizes.
        const fibre = py - wave - 0.19 * sin(11 * px - 3 * py + time)
        const veil = exp(-10 * fibre * fibre)
        const curl = exp(-86 * (fibre - 0.32) ** 2) + exp(-65 * (fibre + 0.38) ** 2)
        const plume = 0.72 * exp(-1.1 * distance) + 0.33 * veil + 0.37 * curl - inner
        const density = clamp(plume) * smooth(clamp(1.95 - distance))
        alpha[k] = 255 * (1 - (1 - density) * settle)
      }
    }
  }
}

export function buttonLiquid(canvas: HTMLCanvasElement | null) {
  if (!canvas) return
  const sample = canvas.closest('[data-sample="active"]')
  const style = getComputedStyle(canvas)
  let mask: ImageData | undefined
  const update = () => {
    const animations = canvas.getAnimations()
    const flow = animations.find(a => a instanceof CSSAnimation && a.animationName === 'button-flow')
    const time = Number(flow?.currentTime ?? 0) / 1000
    if (!animations.some(a => a.playState === 'running' || a instanceof CSSTransition)) cancelFrame(update)
    const front = Number(style.getPropertyValue('--button-front'))
    const cut = Number(style.getPropertyValue('--button-cut'))
    // At transitionrun the canvas can still be blank, before the first mask.
    if (!mask && !cut && !front) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (!cut && !front) {
      ctx.clearRect(0, 0, width, height)
      return
    }
    if (!mask) {
      canvas.width = width
      canvas.height = height
      mask = ctx.createImageData(width, height)
    }
    // A quick click lets the outer plume arrive ahead of the returning
    // colour. Reversing the CSS transition keeps both fronts continuous.
    // Confirmation holds the cut at "expanded". On unlock only the
    // remaining hover grows back, using the original smoke profile.
    const arrival = cut >= expanded
      ? front * (cut - expanded) / (1 - expanded)
      : front + (1 - front) * smooth(clamp(cut / held))
    if (arrival >= 1) mask.data.fill(255)
    else if (arrival > 0) paintFront(mask.data, 0.13 + arrival * 1.85, arrival, false)
    else mask.data.fill(0)
    if (cut > 0 && cut < expanded) paintFront(mask.data, time, cut / held, true)
    ctx.putImageData(mask, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = style.color
    ctx.fillRect(0, 0, width, height)
  }
  const start = (event: Event) => {
    // On a cold hover Chrome can keep the whole group pending until a later
    // compositor frame. Anchor only new transitions to the wave's first frame.
    if (event instanceof TransitionEvent && event.propertyName === '--button-front') {
      const link = canvas.closest('.navigation-link[data-variant="ghost"]:hover')
      const now = document.timeline.currentTime
      if (link && now !== null) {
        for (const motion of link.getAnimations({ subtree: true })) {
          if (motion instanceof CSSTransition && motion.pending && motion.startTime === null &&
              motion.playState === 'running' && ['--button-front', 'background-color', 'translate'].includes(motion.transitionProperty)) {
            motion.startTime = now
          }
        }
      }
    }
    update()
    frame.update(update, true)
  }
  canvas.addEventListener('transitionrun', start)
  canvas.addEventListener('animationstart', start)
  if (sample) update()
  return () => {
    cancelFrame(update)
    canvas.removeEventListener('transitionrun', start)
    canvas.removeEventListener('animationstart', start)
  }
}
