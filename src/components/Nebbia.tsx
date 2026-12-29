import { useLayoutEffect } from 'react'
import './Nebbia.css'

function scrollport(el: HTMLElement) {
  const bounds = el.getBoundingClientRect()
  const left = bounds.left + el.clientLeft
  const top = bounds.top + el.clientTop
  const radius = Math.max(0, parseFloat(getComputedStyle(el).borderTopLeftRadius) - el.clientTop)
  return { left, top, right: left + el.clientWidth, bottom: top + el.clientHeight, radius }
}

// Clip after blur. Keep the original line ends, even when only a sliver is
// visible. The moving edge is centred on its endpoint by translateX(-50%).
function clipPath(clip: ReturnType<typeof scrollport> | undefined, rect: DOMRect, edge?: number) {
  if (!clip) return 'none'
  const left = edge === undefined ? (clip.left - rect.left) + 'px' : `calc(50% + ${clip.left - edge}px)`
  const right = edge === undefined ? (rect.right - clip.right) + 'px' : `calc(50% + ${edge - clip.right}px)`
  return `inset(${clip.top - rect.top}px ${right} ${rect.bottom - clip.bottom}px ${left} round ${clip.radius}px)`
}

// Element rectangles include entire panels and images. Measure only selected
// text fragments, keeping the browser's own wrapping and selection direction.
function fragments(range: Range) {
  const root = range.commonAncestorContainer
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const part = document.createRange()
  const boxes: { rect: DOMRect, dark: boolean, clip?: ReturnType<typeof scrollport> }[] = []
  const ports = new Map<HTMLElement, ReturnType<typeof scrollport>>()
  for (let node: Node | null = root; node; node = walker.nextNode()) {
    if (node.nodeType !== Node.TEXT_NODE || !range.intersectsNode(node)) continue
    const parent = node.parentElement!
    if (parent.closest('[inert], [aria-hidden="true"], .sr-only')) continue
    part.selectNodeContents(node)
    if (node === range.startContainer) part.setStart(node, range.startOffset)
    if (node === range.endContainer) part.setEnd(node, range.endOffset)
    const style = getComputedStyle(parent)
    if (style.userSelect === 'none' || style.visibility !== 'visible') continue
    const lineHeight = parseFloat(style.lineHeight)
    const dark = style.getPropertyValue('--nebbia-surface').trim() === 'dark'
    const area = parent.closest<HTMLElement>('.brace')
    if (area && !ports.has(area)) ports.set(area, scrollport(area))
    const clip = area ? ports.get(area) : undefined
    for (const fragment of part.getClientRects()) {
      // Serif glyph bounds can exceed the line advance. Leave one pixel
      // per side for the soft edge, without changing the native range.
      const height = lineHeight > 2 ? Math.min(fragment.height, lineHeight - 2) : fragment.height
      const rect = new DOMRect(fragment.left, fragment.top + (fragment.height - height) / 2, fragment.width, height)
      if (clip && (rect.bottom <= clip.top || rect.top >= clip.bottom ||
          rect.right <= clip.left || rect.left >= clip.right)) continue
      if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight ||
          rect.right <= 0 || rect.left >= innerWidth) continue
      // Adjacent inline nodes (e.g. punctuation) share a single pair of ends.
      const previous = boxes.at(-1)
      if (previous && previous.dark === dark && previous.clip === clip &&
          previous.rect.top === rect.top && previous.rect.height === rect.height &&
          Math.abs(previous.rect.right - rect.left) < 1) {
        previous.rect.width = rect.right - previous.rect.left
      } else {
        boxes.push({ rect, dark, clip })
      }
    }
  }
  return boxes
}

function install(inertPanels?: string) {
  const root = document.getElementById('root')!
  const layer = document.createElement('div')
  layer.className = 'nebbia'
  layer.setAttribute('aria-hidden', 'true')
  document.body.append(layer)
  const events = new AbortController()
  const options = { passive: true, signal: events.signal }
  const forced = matchMedia('(forced-colors: active)')
  let pointer: number | undefined
  let watching = false
  // Replacing a Studio page can detach the selected nodes without firing
  // selectionchange. Watch the app only while a native range is active.
  const changes = new MutationObserver(paint)
  function watch(active: boolean) {
    if (active === watching) return
    watching = active
    if (active) {
      // Toggling native details can hide a range without firing selectionchange.
      changes.observe(root, { childList: true, subtree: true, attributeFilter: ['open'] })
      // Like details, a panel can hide a selection without changing the range.
      if (inertPanels) {
        for (const panel of root.querySelectorAll(inertPanels)) {
          changes.observe(panel, { attributeFilter: ['inert'] })
        }
      }
      window.addEventListener('scroll', paint, { ...options, capture: true })
      window.addEventListener('resize', paint, options)
      document.fonts.addEventListener('loadingdone', paint, options)
    } else {
      changes.disconnect()
      window.removeEventListener('scroll', paint, true)
      window.removeEventListener('resize', paint)
      document.fonts.removeEventListener('loadingdone', paint)
    }
  }

  function clear() {
    layer.replaceChildren()
    layer.removeAttribute('data-drag')
    document.documentElement.removeAttribute('data-nebbia')
  }

  function paint() {
    const selection = document.getSelection()
    const range = selection?.rangeCount === 1 && !selection.isCollapsed ? selection.getRangeAt(0) : null
    if (!selection || !range || !root.contains(range.commonAncestorContainer) || forced.matches ||
        document.activeElement?.matches('input, textarea, [contenteditable]')) {
      watch(false)
      return clear()
    }
    // Keep tracking an offscreen range until it scrolls back into view.
    watch(true)
    const boxes = fragments(range)
    if (!boxes.length) return clear()
    const reverse = selection.anchorNode === range.endContainer && selection.anchorOffset === range.endOffset
    const { rect: edge, dark: darkEdge, clip: edgeClip } = reverse ? boxes[0] : boxes[boxes.length - 1]
    for (const [index, { rect, dark, clip }] of boxes.entries()) {
      const box = (layer.children.item(index) as HTMLElement | null) ?? layer.appendChild(document.createElement('i'))
      box.toggleAttribute('data-dark', dark)
      box.style.transform = `translate(${rect.left}px, ${rect.top}px)`
      box.style.width = rect.width + 'px'
      box.style.height = rect.height + 'px'
      box.style.clipPath = clipPath(clip, rect)
    }
    while (layer.childElementCount > boxes.length) layer.lastElementChild!.remove()
    const edgeX = reverse ? edge.left : edge.right
    layer.style.setProperty('--edge-clip', clipPath(edgeClip, edge, edgeX))
    layer.style.setProperty('--edge-x', edgeX + 'px')
    layer.style.setProperty('--edge-y', edge.top + 'px')
    layer.style.setProperty('--edge-height', edge.height + 'px')
    layer.toggleAttribute('data-dark', darkEdge)
    layer.toggleAttribute('data-reverse', reverse)
    document.documentElement.setAttribute('data-nebbia', '')
  }

  const finish = () => {
    pointer = undefined
    layer.removeAttribute('data-drag')
  }
  document.addEventListener('selectionchange', () => {
    paint()
    layer.toggleAttribute('data-drag', pointer !== undefined && layer.childElementCount > 0)
  }, options)
  document.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) pointer = event.pointerId
  }, { ...options, capture: true })
  for (const type of ['pointerup', 'pointercancel'] as const) {
    document.addEventListener(type, event => {
      if (event.pointerId === pointer) finish()
    }, { ...options, capture: true })
  }
  document.addEventListener('keydown', finish, options)
  window.addEventListener('blur', finish, options)
  forced.addEventListener('change', paint, options)

  paint()
  return () => {
    watch(false)
    events.abort()
    clear()
    layer.remove()
  }
}

export function Nebbia({ inertPanels }: { inertPanels?: string }) {
  useLayoutEffect(() => install(inertPanels), [inertPanels])
  return null
}
