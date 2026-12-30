export function revealOption(list: HTMLElement, target?: string) {
  const row = target && document.getElementById(target)
  const padding = parseFloat(getComputedStyle(list).paddingTop)
  if (!row) {
    list.scrollTop = 0
    return
  }
  const parent = row.offsetParent
  const top = row.offsetTop + (parent instanceof HTMLElement && parent !== list && parent.matches('.select-options') ? parent.offsetTop : 0)
  if (top - padding < list.scrollTop) list.scrollTop = top - padding
  else if (top + row.offsetHeight + padding > list.scrollTop + list.clientHeight) {
    list.scrollTop = top + row.offsetHeight + padding - list.clientHeight
  }
}

// Measure layout boxes, never the animated transform. Keep the popover in
// the top layer even inside a scrolling or clipped ancestor.
function placeSelect(trigger: HTMLElement, menu: HTMLElement, alignEnd = false) {
  const view = window.visualViewport
  const gap = parseFloat(getComputedStyle(menu).paddingTop)
  const field = trigger.getBoundingClientRect()
  const x = view?.offsetLeft ?? 0
  const y = view?.offsetTop ?? 0
  const width = view?.width ?? document.documentElement.clientWidth
  const height = view?.height ?? document.documentElement.clientHeight
  const bottom = y + height
  if (field.bottom <= y || field.top >= bottom || field.right <= x || field.left >= x + width) {
    menu.hidePopover()
    return
  }

  const limit = width - gap * 2
  menu.style.maxWidth = limit + 'px'
  menu.style.minWidth = Math.min(field.width, limit) + 'px'
  const above = field.top - y - gap * 2
  const below = bottom - field.bottom - gap * 2
  const list = menu.querySelector<HTMLElement>('.brace-window')
  const contentHeight = menu.scrollHeight + (list ? list.scrollHeight - list.clientHeight : 0)
  const up = below < contentHeight && above > below
  menu.style.setProperty('--available', Math.max(0, up ? above : below) + 'px')
  const box = menu.offsetWidth
  if (menu.classList.contains('brace')) menu.toggleAttribute('data-scrollable', box > menu.clientWidth)
  const left = Math.max(x + gap, Math.min(alignEnd ? field.right - box : field.left, x + width - gap - box))
  menu.style.left = left + 'px'
  menu.style.top = (up ? field.top - gap - menu.offsetHeight : field.bottom + gap) + 'px'
  menu.toggleAttribute('data-above', up)
  // Keep both horizontal edges aligned at the start of the fold.
  const extra = box - field.width
  const origin = extra > 0 ? Math.min(1, Math.max(0, (field.left - left) / extra)) : 0
  menu.style.transformOrigin = origin * 100 + '% ' + (up ? 'bottom' : 'top')
  menu.style.setProperty('--trigger-ratio', String(Math.min(1, field.width / box)))
}

// The starting style is captured as soon as the browser enters the top layer.
// Measure while still inert. An interrupted close already has a layout box.
export function prepareSelect(trigger: HTMLElement, menu: HTMLElement, alignEnd = false) {
  if (menu.offsetWidth) return
  menu.style.transition = 'none'
  menu.style.display = 'block'
  placeSelect(trigger, menu, alignEnd)
  // Commit the folded transform before the native open transition starts.
  void menu.offsetWidth
  menu.style.removeProperty('display')
  menu.style.removeProperty('transition')
}

export function positionSelect(trigger: HTMLElement, menu: HTMLElement, alignEnd = false) {
  const view = window.visualViewport
  const place = () => placeSelect(trigger, menu, alignEnd)
  // Fixed tools can consume both sides of a short viewport. Make room once
  // on open or resize without fighting subsequent manual page scrolling.
  function fit() {
    place()
    const list = menu.querySelector<HTMLElement>('.brace-window')
    const row = list?.querySelector<HTMLElement>('[role="option"]') ?? list?.querySelector<HTMLElement>('.floating-caption')
    if (!list || !row || list.clientHeight >= row.offsetHeight || !menu.matches(':popover-open')) return
    // The focused input reserves scroll margin for the returning navigation.
    // Align its same-sized surface so that margin cannot displace the popup.
    const surface = trigger.closest('.loruni-select') ?? trigger
    surface.scrollIntoView({ block: menu.hasAttribute('data-above') ? 'end' : 'start', behavior: 'instant' })
    place()
  }
  fit()
  const resize = new ResizeObserver(place)
  resize.observe(trigger)
  resize.observe(menu)
  function scroll(event: Event) {
    if (!(event.target instanceof Node && menu.contains(event.target))) place()
  }
  window.addEventListener('scroll', scroll, true)
  window.addEventListener('resize', fit)
  view?.addEventListener('resize', fit)
  view?.addEventListener('scroll', place)
  return () => {
    resize.disconnect()
    window.removeEventListener('scroll', scroll, true)
    window.removeEventListener('resize', fit)
    view?.removeEventListener('resize', fit)
    view?.removeEventListener('scroll', place)
  }
}
