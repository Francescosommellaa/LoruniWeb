import assert from 'node:assert/strict'

export async function assertMultiple(item, theme, selected) {
  const dark = /dark|scuro/i.test(theme)
  const sign = item.locator('svg.multiselect-sign')
  assert.ok(await sign.isVisible(), 'Segno di selezione multipla assente')
  const state = await item.evaluate(async el => {
    await Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished))
    const sign = el.querySelector('.multiselect-sign')
    const style = getComputedStyle(sign)
    const fill = getComputedStyle(el, '::before')
    // Chrome serializes color-mix in fractional sRGB, even for an opaque fill.
    const ctx = new OffscreenCanvas(1, 1).getContext('2d')
    ctx.fillStyle = fill.backgroundColor
    ctx.fillRect(0, 0, 1, 1)
    return {
      ink: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor,
      visible: sign.checkVisibility({ opacityProperty: true }) && sign.getBoundingClientRect().width >= 16,
      stroke: style.stroke, angle: style.rotate, opacity: fill.opacity, fill: [...ctx.getImageData(0, 0, 1, 1).data],
      hover: el.matches(':hover') && matchMedia('(hover: hover)').matches,
    }
  })
  assert.equal(await item.getAttribute('aria-selected'), String(selected))
  assert.equal(state.ink, dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)')
  assert.equal(state.background, 'rgba(0, 0, 0, 0)')
  assert.ok(state.visible)
  assert.equal(state.stroke, state.ink)
  assert.equal(state.angle, selected ? '45deg' : '0deg')
  assert.equal(state.opacity, selected ? '1' : '0')
  const pixel = dark ? (state.hover ? [40, 40, 44] : [47, 47, 50])
    : (state.hover ? [229, 229, 229] : [237, 237, 237])
  if (selected) assert.deepEqual(state.fill, [...pixel, 255])
  for (const icon of await item.locator('svg').all()) {
    assert.equal(await icon.evaluate(n => getComputedStyle(n).stroke), state.ink)
  }
  return [...pixel, 255]
}

// Keep the confirmed choice distinct from the travelling preview and the focus ring.
export async function assertSelected(item, theme, pressed = false) {
  const dark = /dark|scuro/i.test(theme)
  const ink = dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)'
  const fill = dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
  const down = dark ? 'rgb(237, 237, 237)' : 'rgb(69, 69, 72)'
  assert.ok(await item.isVisible())
  assert.ok(await item.evaluate(n => n.matches('[aria-selected=true], a[aria-current=true]')))
  assert.equal(await item.locator('.lucide-check').count(), 0)
  if (await item.evaluate(el => !!el.closest('[aria-multiselectable=true]'))) {
    return assertMultiple(item, theme, true)
  }
  assert.deepEqual(await item.evaluate(n => {
    const style = getComputedStyle(n)
    return [style.color, style.backgroundColor]
  }), [ink, pressed ? down : fill])
  for (const icon of await item.locator('svg').all()) {
    assert.equal(await icon.evaluate(n => getComputedStyle(n).stroke), ink)
  }
}
