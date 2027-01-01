import { easeInOut } from 'motion'
import { cursorAssets } from './cursor-assets'

type Gesture = keyof typeof cursorAssets
const duration = 168
const gestures = Object.keys(cursorAssets) as Gesture[]
const drawings = import.meta.glob<string>('./cursor-*.svg', { eager: true, query: '?raw', import: 'default' })

// Only the bundled drawings supply markup. The first two circles are the
// outline and stroke. Give each symbol its own ID while two marks overlap.
const art = gestures.map(name => {
  const svg = drawings[`./cursor-${name}.svg`]
  const [, ring, mark] = svg.match(/<svg[^>]*>\s*((?:<circle[^>]*\/>\s*){2})([\s\S]*)<\/svg>/)!
  const dot = Number(mark.match(/<circle .*? r="([\d.]+)"/)?.[1] ?? 0)
  return { ring, radius: Number(ring.match(/ r="([\d.]+)"/)![1]), mark: mark.replaceAll('mark', name), dot }
})

const still = (name: Gesture) => gestures.map(key => Number(key === name))

function symbol(mark: string, opacity: number) {
  return `<g opacity="${opacity}" transform="translate(16 16) scale(${.91 + .09 * opacity}) translate(-16 -16)">${mark}</g>`
}

function draw(weights: number[]) {
  const radius = weights.reduce((sum, w, i) => sum + w * art[i].radius, 0)
  const ring = art[0].ring.replaceAll(/ r="[^"]+"/g, ` r="${radius}"`)
  // Rest, Hover and Press share one dot. Cross-fading two copies would dim it.
  const marks: string[] = []
  let dot = 0, size = 0
  weights.forEach((w, i) => {
    if (!w) return
    if (art[i].dot) {
      dot += w
      size += art[i].dot * w
    } else marks.push(symbol(art[i].mark, w))
  })
  if (dot) marks.push(symbol(art[0].mark.replace(/ r="[^"]+"/, ` r="${size / dot}"`), dot))
  return new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="4 4 24 24" fill="none">',
    ring, ...marks, '</svg>'], { type: 'image/svg+xml' })
}

// Resolve relative paths and absolute URLs through the actual anchor. A card
// or a filled link can still be an ordinary jump within the document.
function destination(link: HTMLAnchorElement): Gesture {
  if (link.protocol === 'mailto:') return 'email'
  if (link.protocol === 'tel:') return 'phone'
  if (link.hasAttribute('download') && link.origin === location.origin) return 'download'
  const target = link.target.toLowerCase()
  if (target && !['_self', '_parent', '_top'].includes(target)) return 'card'
  if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return 'card'

  // A hash router may identify a page and its sections in the same URL.
  const page = link.closest<HTMLElement>('[data-cursor-page]')?.dataset.cursorPage
  if (page && link.hash.startsWith(page.split('/')[0] + '/') &&
    link.hash !== page && !link.hash.startsWith(page + '/')) return 'card'
  return 'link'
}

// Change only the browser's image list, never the pointer position.
export function animateCursor(host: HTMLElement) {
  let gesture: Gesture = 'rest'
  let visible = still(gesture)
  let current = cursorAssets[gesture]
  let tick = 0
  let deadline = 0
  let pending = ''
  let releaseGrip: (() => void) | undefined
  let anchor: HTMLAnchorElement | null = null

  function cancel() {
    cancelAnimationFrame(tick)
    clearTimeout(deadline)
    if (pending) URL.revokeObjectURL(pending)
    pending = ''
    host.style.setProperty(`--cursor-${gesture}`, `url("${cursorAssets[gesture]}") 12 12`)
  }

  function settle() {
    cancel()
    if (current.startsWith('blob:')) URL.revokeObjectURL(current)
    current = cursorAssets[gesture]
    visible = still(gesture)
  }

  function leave() {
    anchor?.removeAttribute('data-cursor-destination')
    anchor = null
    settle()
    gesture = 'rest'
    visible = still(gesture)
    current = cursorAssets[gesture]
  }

  // The range owns capture and value changes. Mirror its active thumb only
  // for a mouse, and restore the free pointer even on a release outside.
  function grip(target: Element) {
    releaseGrip?.()
    const axis = target.closest('input[type="range"], .range-hit')?.closest('.slider-axis')
    if (!axis?.querySelector('input:enabled')) return
    const controller = new AbortController()
    const { signal } = controller
    axis.setAttribute('data-gripping', '')
    releaseGrip = () => {
      axis.removeAttribute('data-gripping')
      controller.abort()
      releaseGrip = undefined
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      window.addEventListener(type, releaseGrip, { signal, capture: true })
    }
    window.addEventListener('blur', releaseGrip, { signal })
    document.addEventListener('visibilitychange', releaseGrip, { signal })
  }

  function change(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
    if (event.type === 'pointerdown' && event.isPrimary && event.button === 0) grip(event.target)
    update(event.target)
  }

  function update(target: Element) {
    const link = target.closest<HTMLAnchorElement>('a[href]')
    if (anchor !== link) anchor?.removeAttribute('data-cursor-destination')
    anchor = link
    if (link) link.dataset.cursorDestination = destination(link)
    const state = getComputedStyle(target).getPropertyValue('--gesture').trim()
    const next = state === 'button' ? 'hover' : state
    if (!Object.hasOwn(cursorAssets, next) || next === gesture) return

    cancel()
    gesture = next as Gesture
    if (current === cursorAssets[gesture]) return
    let progress = 0
    const from = visible
    const to = still(gesture)
    // When reversing a short press, cover only the distance still visible.
    const span = duration * Math.sqrt(1 - from[gestures.indexOf(gesture)])
    const start = performance.now()
    const property = `--cursor-${gesture}`
    const fallback = host.style.getPropertyValue(property)
    function show() {
      host.style.setProperty(property, `url("${current}") 12 12, ${fallback}`)
    }
    function step() {
      const elapsed = performance.now() - start
      if (elapsed >= span) return settle()
      tick = requestAnimationFrame(step)
      if (pending) return
      // Prepare for the next paint, allowing half a 60 Hz frame for decoding.
      // A late paint can skip the entire cross-fade. Limit each advance from
      // the last decoded frame, keeping the original deadline and easing.
      const t = Math.min(progress + 0.35, easeInOut(Math.min(1, (elapsed + 8) / span)))
      const weights = from.map((w, i) => w + (to[i] - w) * t)
      const image = new Image()
      const url = URL.createObjectURL(draw(weights))
      pending = url
      image.src = url
      image.decode().then(() => {
        if (pending !== url) return
        pending = ''
        if (current.startsWith('blob:')) URL.revokeObjectURL(current)
        progress = t
        visible = weights
        current = url
        show()
      }, () => {
        if (pending === url) settle()
      })
    }
    show()
    // Finish even if rendering stalls or the tab stops receiving frames.
    deadline = window.setTimeout(settle, span)
    step()
  }

  // A click can change the next action without moving the mouse.
  const states = new MutationObserver(records => {
    if (!host.matches(':hover') || !records.some(({ target }) => target instanceof Element && target.matches(':hover'))) return
    update(Array.from(host.querySelectorAll(':hover')).at(-1) ?? host)
  })
  states.observe(host, { subtree: true, attributeFilter: ['aria-busy', 'data-confirmed', 'aria-expanded',
    'aria-disabled', 'disabled', 'aria-haspopup', 'href', 'target', 'download', 'data-cursor-action', 'data-drawing'] })
  const events = ['pointerover', 'pointerdown', 'pointerup'] as const
  for (const type of events) host.addEventListener(type, change, true)
  host.addEventListener('pointerleave', leave)
  host.addEventListener('pointercancel', leave)
  return () => {
    states.disconnect()
    releaseGrip?.()
    leave()
    for (const type of events) host.removeEventListener(type, change, true)
    host.removeEventListener('pointerleave', leave)
    host.removeEventListener('pointercancel', leave)
  }
}
