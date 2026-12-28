import { useLayoutEffect } from 'react'
import './Nebbia.css'

// Element rectangles include entire panels and images. Measure only selected
// text fragments, keeping the browser's own wrapping and selection direction.
function fragments(range: Range) {
  const root = range.commonAncestorContainer
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const part = document.createRange()
  const boxes = []
  for (let node: Node | null = root; node; node = walker.nextNode()) {
    if (node.nodeType !== Node.TEXT_NODE || !range.intersectsNode(node)) continue
    const parent = node.parentElement!
    if (parent.closest('[inert], [aria-hidden="true"], .sr-only')) continue
    part.selectNodeContents(node)
    if (node === range.startContainer) part.setStart(node, range.startOffset)
    if (node === range.endContainer) part.setEnd(node, range.endOffset)
    const style = getComputedStyle(parent)
    if (style.userSelect === 'none' || style.visibility !== 'visible') continue
    const dark = style.getPropertyValue('--nebbia-surface').trim() === 'dark'
    for (const rect of part.getClientRects()) {
      if (rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight &&
          rect.right > 0 && rect.left < innerWidth) boxes.push({ rect, dark })
    }
  }
  return boxes
}

function install() {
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
      changes.observe(root, { childList: true, subtree: true })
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
    const { rect: edge, dark: darkEdge } = reverse ? boxes[0] : boxes[boxes.length - 1]
    for (const [index, { rect, dark }] of boxes.entries()) {
      const box = (layer.children.item(index) as HTMLElement | null) ?? layer.appendChild(document.createElement('i'))
      box.toggleAttribute('data-dark', dark)
      box.style.transform = `translate(${rect.left}px, ${rect.top}px)`
      box.style.width = rect.width + 'px'
      box.style.height = rect.height + 'px'
    }
    while (layer.childElementCount > boxes.length) layer.lastElementChild!.remove()
    layer.style.setProperty('--edge-x', (reverse ? edge.left : edge.right) + 'px')
    layer.style.setProperty('--edge-y', edge.top + 'px')
    layer.style.setProperty('--edge-height', edge.height + 'px')
    layer.toggleAttribute('data-dark', darkEdge)
    layer.toggleAttribute('data-drag', pointer !== undefined)
    document.documentElement.setAttribute('data-nebbia', '')
  }

  const finish = () => {
    pointer = undefined
    layer.removeAttribute('data-drag')
  }
  document.addEventListener('selectionchange', paint, options)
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

export function Nebbia() {
  useLayoutEffect(install, [])
  return null
}
