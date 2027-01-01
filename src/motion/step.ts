// The field owns the value. Only the visible step restarts on a quick reversal.
export function stepNumber(row: HTMLElement, direction: number) {
  row.dataset.step = direction > 0 ? 'up' : 'down'
  const animation = row.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'number-step')
  if (!animation) {
    delete row.dataset.step
    return
  }
  animation.currentTime = 0
  const clear = () => { if (!row.getAnimations().includes(animation)) delete row.dataset.step }
  animation.finished.then(clear, clear)
}
