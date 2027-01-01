import { useLayoutEffect } from 'react'
import { Nebbia } from '../motion/Nebbia'

// Keep the site's smoke gesture separate from native text selection.
// Only the initial press on the text must stop before it reaches the scene.
function reserveText(event: PointerEvent) {
  const target = event.target
  if (!event.isPrimary || event.button !== 0 || !(target instanceof Element) ||
      target.closest('a, button, input, textarea, select, [contenteditable]') ||
      !target.closest('section, .bar-hero')?.querySelector(':scope > .smoke-field')) return
  const hit = document.createRange()
  hit.selectNodeContents(target)
  if ([...hit.getClientRects()].some(r => event.clientX >= r.left && event.clientX <= r.right &&
      event.clientY >= r.top && event.clientY <= r.bottom)) event.stopPropagation()
}

export function SiteNebbia() {
  useLayoutEffect(() => {
    const texts = document.querySelectorAll<HTMLElement>('.loruni-bar main :is(p, h1, h2, .bar-count)')
    for (const text of texts) text.addEventListener('pointerdown', reserveText, { passive: true })
    return () => {
      for (const text of texts) text.removeEventListener('pointerdown', reserveText)
    }
  }, [])
  return <Nebbia />
}
