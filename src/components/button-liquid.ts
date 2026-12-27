import { cancelFrame, frame } from 'motion'

const { sin, cos, exp } = Math

// Distort a soft cutout in the hover colour. Alpha exposes the real surface,
// including the background of an Outline or Ghost button.
function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const style = getComputedStyle(canvas)
  const ink = style.color
  // Only the blurred colour field is sampled. Labels and icons remain native.
  const width = 192, height = 56
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const mask = ctx.createImageData(width, height)
  return (time: number, front?: number) => {
    // Hover traces the same currents in both directions. The original colour
    // shows through the cutout on press, so its alpha is the inverse.
    const hover = front !== undefined
    const spread = hover ? Math.max(front, 0.001) ** 0.58 : 1
    const span = hover ? 1.7 * spread + 0.75 * spread ** 7 : 1
    const rise = hover ? 1.55 * spread + spread ** 7 : 1
    const settle = hover ? Math.min(1, (1 - front) * 3) : 1
    const left = -0.37 + 0.14 * sin(1.71 * time)
    const right = 0.36 + 0.13 * cos(2.07 * time)
    const crest = -0.58 + 0.23 * cos(2.41 * time)
    const trough = 0.57 + 0.24 * sin(1.93 * time)
    const roll = 2.8 + 1.8 * sin(2.67 * time)
    const fold = -3.1 + 1.7 * cos(2.23 * time)
    const drift = 0.055 * sin(3.21 * time) + 0.025 * sin(4.7 * time)
    for (let j = 0; j < height; j++) {
      const y = ((2 * j + 1) / height - 1) / rise
      // Let the shoulders curl freely while the middle conserves the 60% span.
      const current = 1 - exp(-10 * y * y)
      for (let i = 0; i < width; i++) {
        const x = ((2 * i + 1) / width - 1) / span
        // Two counter-rotating currents pull the perimeter back into the body.
        const a = x - left, b = y - crest
        const angle = current * roll * exp(-12 * a * a - 4 * b * b)
        const u = left + a * cos(angle) - b * sin(angle) / 2
        const v = crest + 2 * a * sin(angle) + b * cos(angle)
        const c = u - right, d = v - trough
        const turn = current * fold * exp(-11 * c * c - 4 * d * d)
        const px = right + c * cos(turn) - d * sin(turn) / 2
        const py = trough + 2 * c * sin(turn) + d * cos(turn)
        const wave = 0.22 * sin(6 * px + 2.5 * time) + 0.13 * sin(10 * px - 1.7 * time)
        const radius = (px - drift) / 0.60
        const depth = (py - wave) / 1.06
        const distance = radius * radius + depth * depth
        // A softer fold follows the same distorted contour just inside the rim.
        const foldDepth = distance - 0.40 - 0.13 * sin(8 * px - 2.8 * time)
        const inner = 0.36 * current * exp(-42 * foldDepth * foldDepth)
        const edge = Math.max(0, (distance - 0.61) / 0.78)
        const outside = Math.min(1, edge + inner)
        mask.data[(j * width + i) * 4 + 3] = 255 * (hover ? 1 - outside * settle : outside)
      }
    }
    ctx.putImageData(mask, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = hover ? style.color : ink
    ctx.fillRect(0, 0, width, height)
  }
}

export function hoverLiquid(canvas: HTMLCanvasElement) {
  const transition = canvas.getAnimations().find(a =>
    a instanceof CSSTransition && a.transitionProperty === '--button-front')
  if (!transition) return
  const draw = paint(canvas)
  if (!draw) return
  const style = getComputedStyle(canvas)
  let previous = -1
  const update = () => {
    const front = Number(style.getPropertyValue('--button-front'))
    if (front === previous || front <= 0 || front >= 1) return
    previous = front
    draw(0.17 + front * 1.6, front)
  }
  const stop = () => cancelFrame(update)
  update()
  frame.update(update, true)
  void transition.finished.then(stop, stop)
}

export function previewLiquid(canvas: HTMLCanvasElement | null) {
  if (canvas?.closest('[data-sample="active"]')) paint(canvas)?.(0)
}

export function startLiquid(canvas: HTMLCanvasElement) {
  const hold = canvas.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'button-flow')
  if (!hold) return
  const draw = paint(canvas)
  if (!draw) return
  const update = () => {
    if (hold.currentTime !== null) draw(Number(hold.currentTime) / 1000)
  }
  const stop = () => {
    cancelFrame(update)
    if (!canvas.isConnected || !canvas.closest('[data-sample="active"]')) return
    // Keep the last moving frame throughout the release, then restore the sample.
    const drain = canvas.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'button-drain')
    const reset = () => {
      if (canvas.isConnected && !canvas.getAnimations().some(a => a.playState === 'running')) draw(0)
    }
    if (drain) void drain.finished.then(reset, reset)
    else reset()
  }
  update()
  frame.update(update, true)
  void hold.finished.then(stop, stop)
}
