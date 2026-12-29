import type { MouseEvent } from 'react'

// Cancel only the browser's default action. Keep focus, press and local handlers intact.
function simulateLink(event: MouseEvent<HTMLElement>) {
  if (event.button > 1 || !(event.target instanceof Element)) return
  const link = event.target.closest('article a[href]:not(.components-link)')
  if (!(link instanceof HTMLAnchorElement)) return
  event.preventDefault()
  // The article is keyed by catalog entry or topic, so the preview ends when leaving the page.
  if (link.classList.contains('loruni-link')) link.dataset.sample = 'visited'
}

export const demoActions = { onClick: simulateLink, onAuxClick: simulateLink }
