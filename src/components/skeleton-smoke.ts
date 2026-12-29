import { cancelFrame, frame } from 'motion'

const { cos, exp, sin } = Math

// Two counter-rotating currents bend the trails most near their centres.
// Work in the 160 × 60 mask, independently of the size of the placeholder.
function draw(paths: NodeListOf<SVGPathElement>, t: number) {
  const left = 46 + 18 * sin(.71 * t)
  const right = 114 + 16 * sin(.87 * t + 1)
  const high = 25 + 6 * cos(1.07 * t)
  const low = 35 + 5 * sin(.93 * t)
  const roll = 2.7 + 1.3 * sin(1.23 * t)
  const fold = -2.8 + 1.4 * cos(1.37 * t)
  function point(x: number, y: number) {
    const a = x - left, b = y - high
    const turn = roll * exp(-a * a / 580 - b * b / 260)
    const u = left + a * cos(turn) - 1.5 * b * sin(turn)
    const v = high + a * sin(turn) / 1.5 + b * cos(turn)
    const c = u - right, d = v - low
    const angle = fold * exp(-c * c / 580 - d * d / 260)
    const px = right + c * cos(angle) - 1.5 * d * sin(angle)
    const py = low + c * sin(angle) / 1.5 + d * cos(angle)
    return px.toFixed(2) + ' ' + py.toFixed(2) + ' '
  }
  let core = '', edge = ''
  for (let x = -12; x <= 172; x += 2) {
    const y = 37 - .09 * x + 5 * sin(.067 * x - 1.42 * t) + 2.2 * sin(.117 * x - 1.93 * t)
    const curl = 3.6 * sin(.091 * x - 1.17 * t) + 2 * cos(.149 * x - 2.11 * t)
    core += point(x, y + curl)
    edge += point(x, y - 1.4 * curl - 3)
  }
  paths[0].setAttribute('d', 'M' + core)
  paths[1].setAttribute('d', 'M' + edge)
}

export function followSmoke(layer: SVGSVGElement, flow: Animation) {
  const paths = layer.querySelectorAll('path')
  const delay = flow.effect?.getTiming().delay ?? 0
  let previous: number | undefined
  function update() {
    const time = Number(flow.currentTime)
    if (time === previous) return
    previous = time
    // Use elapsed time, not the repeating phase of the CSS animation.
    draw(paths, (time - delay) / 1000)
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) frame.update(update, true)
    else cancelFrame(update)
  })
  observer.observe(layer)
  function stop() {
    observer.disconnect()
    cancelFrame(update)
  }
  void flow.finished.catch(stop)
  return stop
}
