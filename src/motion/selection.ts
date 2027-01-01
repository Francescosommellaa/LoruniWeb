import { motionMedia } from './runtime'

function inView(row: HTMLElement, view: DOMRect) {
  const box = row.getBoundingClientRect()
  const center = box.top + box.height / 2
  return center >= view.top && center <= view.bottom
}

export function nearestChoice(list: HTMLElement, target: HTMLElement) {
  const view = (list.closest('[role="listbox"], [popover], .brace-window') ?? list).getBoundingClientRect()
  const rows = list.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"], a[href][aria-current]:not([aria-current="false"])')
  return [...rows].filter(row => inView(row, view)).sort((a, b) =>
    Math.abs(a.offsetTop - target.offsetTop) - Math.abs(b.offsetTop - target.offsetTop))[0]
}

// Capture the visible path before hidePopover and the value change. The clipped
// inverse layer has no options or handlers. The real list stays the source of truth.
export function prepareSelection(id?: string) {
  const next = id && document.getElementById(id)
  if (!next || next.matches('[aria-selected="true"]') ||
    matchMedia(motionMedia.static).matches) return
  const list = next.closest<HTMLElement>('.select-options')
  const menu = list?.closest<HTMLElement>('.select-menu:popover-open')
  if (!list || !menu) return
  const previous = nearestChoice(list, next)
  if (!previous || !inView(next, list.closest('[role="listbox"]')!.getBoundingClientRect())) return

  const top = Math.min(previous.offsetTop, next.offsetTop)
  const bottom = Math.max(previous.offsetTop + previous.offsetHeight, next.offsetTop + next.offsetHeight)
  const layer = document.createElement('div')
  layer.className = 'select-confirm'
  layer.setAttribute('aria-hidden', 'true')
  layer.inert = true
  layer.style.top = top + 'px'
  layer.style.height = bottom - top + 'px'
  layer.style.left = next.offsetLeft + 'px'
  layer.style.width = next.offsetWidth + 'px'
  const clip = (row: HTMLElement) => 'inset(' + (row.offsetTop - top) + 'px 0 ' +
    (bottom - row.offsetTop - row.offsetHeight) + 'px round var(--dimensions-radius-m))'
  layer.style.setProperty('--from-choice', clip(previous))
  layer.style.setProperty('--to-choice', clip(next))
  for (const row of list.querySelectorAll<HTMLElement>('[role="option"], .floating-caption')) {
    if (row.offsetTop < top || row.offsetTop >= bottom) continue
    const label = document.createElement('span')
    label.className = row.matches('.floating-caption') ? 'select-confirm-caption' : 'select-confirm-label'
    label.style.top = row.offsetTop - top + 'px'
    label.style.height = row.offsetHeight + 'px'
    for (const child of row.childNodes) label.append(child.cloneNode(true))
    for (const node of label.querySelectorAll('[id]')) node.removeAttribute('id')
    layer.append(label)
  }
  list.append(layer)
  requestAnimationFrame(() => {
    if (!layer.isConnected) return
    const exit = menu.getAnimations().map(animation => animation.finished)
    void Promise.allSettled(exit).then(() => layer.remove())
  })
  return true
}
