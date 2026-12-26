import { legalDocuments } from './legal-config'

// Only static, same-origin pages. Local anchors already have their content.
export function preparePage({ target }: { target: EventTarget }) {
  if (!(target instanceof Element)) return
  const path = target.closest('a')?.getAttribute('href')
  if (!path || path === location.pathname || (path !== '/' && !legalDocuments.some(item => item.path === path))) return
  if (document.head.querySelector(`link[rel="prefetch"][href="${path}"]`)) return
  const hint = document.createElement('link')
  hint.rel = 'prefetch'
  hint.href = path
  document.head.append(hint)
}
