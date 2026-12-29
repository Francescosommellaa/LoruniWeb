import './Brace.css'

// Measure before :modal locks the root. Overlay scrollbars and short pages need no gutter.
export function showModalWithScrollLock(dialog: HTMLDialogElement, target?: HTMLElement | null) {
  dialog.dataset.pageScrollbar = document.documentElement.clientWidth < window.innerWidth ? 'stable' : 'auto'
  // Let showModal focus the target directly, even when the scroll region is focusable.
  const previous = target?.autofocus
  target?.setAttribute('autofocus', '')
  try {
    dialog.showModal()
  } finally {
    if (!previous) target?.removeAttribute('autofocus')
  }
}
