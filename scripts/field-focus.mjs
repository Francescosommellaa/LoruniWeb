import assert from 'node:assert/strict'

// Mouse and touch keep a visible field boundary and the native insertion point.
export async function assertPointerField(field) {
  const view = await field.evaluate(el => {
    const css = getComputedStyle(el)
    return {
      focused: el === el.ownerDocument.activeElement, outline: css.outlineStyle,
      impulse: el.getAnimations().some(a => a.animationName === 'impulso-soft'),
      border: css.borderTopColor, width: css.borderTopWidth,
    }
  })
  assert.ok(view.focused, 'Focus sul campo')
  assert.equal(view.outline, 'none')
  assert.equal(view.impulse, false)
  assert.notEqual(view.border, 'rgba(0, 0, 0, 0)')
  assert.equal(view.width, '1px')
}

export async function assertKeyboardField(field) {
  assert.deepEqual(await field.evaluate(el => {
    const css = getComputedStyle(el)
    return [el === document.activeElement, css.outlineStyle, css.outlineWidth, css.outlineOffset]
  }), [true, 'solid', '2px', '2px'])
}
