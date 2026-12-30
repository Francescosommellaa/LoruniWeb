import assert from 'node:assert/strict'

// Composite the actual solid backgrounds, including transparent rows and color-mix.
export async function paint(node, part = 'visible') {
  assert.ok(await node.isVisible())
  return node.evaluate((el, part) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const layers = []
    for (let box = el; box; box = box.parentElement) {
      layers.unshift(getComputedStyle(box).backgroundColor)
      if (box.matches(':popover-open')) break
    }
    function rgb(...colors) {
      for (const color of colors) {
        ctx.fillStyle = color
        ctx.fillRect(0, 0, 1, 1)
      }
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }
    const style = getComputedStyle(el, part !== 'value' && el.matches(':placeholder-shown') ? '::placeholder' : null)
    const colors = { fill: rgb('white', ...layers), ink: rgb(style.color) }
    if (el.matches('input[role="switch"]')) colors.border = rgb(style.borderTopColor)
    return colors
  }, part)
}

export function ratio(a, b) {
  const luminance = rgb => rgb.reduce((sum, n, i) => {
    const c = n / 255
    return sum + [0.2126, 0.7152, 0.0722][i] * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  }, .05)
  const pair = [luminance(a), luminance(b)]
  return Math.max(...pair) / Math.min(...pair)
}

// Fixed references from DESIGN.md, independent of the CSS under test.
export function assertDisabledAction(colors, variant, theme) {
  if (variant === 'primary') {
    assert.deepEqual(colors, { ink: [185, 141, 126], fill: [246, 214, 206] }, variant)
  } else if (variant === 'secondary') {
    assert.deepEqual(colors, { ink: [139, 139, 141], fill: [189, 189, 190] }, variant)
  } else {
    assert.ok(variant === 'outline' || variant === 'ghost')
    assert.deepEqual(colors.ink, theme === 'dark' ? [69, 69, 72] : [189, 189, 190], variant)
  }
}

export async function distinguish(off, on, name) {
  assert.ok(await off.isDisabled(), name)
  const inactive = await paint(off)
  const available = await paint(on)
  // The italic placeholder and the value are separate visible states. On dark
  // surfaces both placeholders can share an ink while the values must differ.
  const input = /^(?:text|number)-input(?: |$)/.test(name)
  const picker = /^(?:combobox|multiselect|time-picker)(?: |$)/.test(name)
  const dark = (input || picker) && await off.evaluate(el => el.closest('[data-surface]').dataset.surface === 'dark')
  const hint = (input || picker) && await on.evaluate(el => el.matches(':placeholder-shown') && !!el.placeholder.trim())
  if (hint) {
    const style = el => getComputedStyle(el, '::placeholder').fontStyle
    assert.deepEqual(available.ink, dark ? [189, 189, 190] : [105, 105, 107], name + ' · tinta segnaposto')
    assert.equal(await on.evaluate(style), 'italic')
    assert.equal(await off.evaluate(style), 'normal')
    assert.ok(ratio(available.fill, available.ink) >= 4.5, name + ' · segnaposto disponibile')
    if (picker) assert.deepEqual(inactive.ink, dark ? [189, 189, 190] : [79, 79, 82], name + ' · segnaposto bloccato')
  }
  const value = hint ? await paint(on, 'value') : available
  // Local visual regression targets, independent of formal conformance.
  if (input) {
    assert.deepEqual(inactive, dark
      ? { ink: [69, 69, 72], fill: [37, 37, 41] }
      : { ink: [189, 189, 190], fill: [246, 246, 246] }, name)
    assert.ok(ratio(value.fill, value.ink) >= 4.5, name + ' · valore disponibile')
    assert.ok(ratio(value.ink, inactive.ink) >= 3, name + ' · distinzione dal valore disponibile')
    const canvas = dark ? [29, 29, 33] : [250, 250, 250]
    assert.ok(ratio(inactive.fill, canvas) < ratio(available.fill, canvas), name + ' · fondo attenuato')
    return inactive
  }
  if (name === 'outline' || name === 'ghost') {
    const frame = el => {
      const css = getComputedStyle(el)
      return [css.backgroundColor, css.borderTopColor]
    }
    const [fill, border] = await off.evaluate(frame)
    assert.equal(fill, 'rgba(0, 0, 0, 0)', name)
    assert.deepEqual(inactive.fill, available.fill)
    assert.equal(border === fill, name === 'ghost')
    if (name === 'outline') {
      assert.notEqual(border, (await on.evaluate(frame))[1])
      assert.equal(border, await off.evaluate(el => getComputedStyle(el).color))
    }
    assert.ok(ratio(inactive.ink, available.ink) >= 3, name)
  } else {
    assert.ok(ratio(inactive.fill, available.fill) >= 1.25, name + ' · fondi troppo simili')
  }
  if (['primary', 'secondary', 'outline', 'ghost'].includes(name)) {
    const theme = await off.evaluate(el => el.closest('[data-surface]')?.dataset.surface)
    assertDisabledAction(inactive, name, theme)
    assert.ok(ratio(available.fill, available.ink) >= 4.5, name + ' · testo disponibile')
  } else {
    assert.ok(ratio(inactive.fill, inactive.ink) >= 4.5, name + ' · testo poco leggibile')
  }
  assert.notDeepEqual(inactive.ink, value.ink, name)
  return inactive
}
