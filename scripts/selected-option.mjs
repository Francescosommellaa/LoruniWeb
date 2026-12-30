import assert from 'node:assert/strict'

// Keep the confirmed choice distinct from the travelling preview and the focus ring.
export async function assertSelected(item, theme, pressed = false) {
  const dark = /dark|scuro/i.test(theme)
  const ink = dark ? 'rgb(29, 29, 33)' : 'rgb(250, 250, 250)'
  const fill = dark ? 'rgb(250, 250, 250)' : 'rgb(29, 29, 33)'
  const down = dark ? 'rgb(237, 237, 237)' : 'rgb(69, 69, 72)'
  assert.ok(await item.isVisible())
  assert.ok(await item.evaluate(n => n.matches('[aria-selected=true], a[aria-current=true]')))
  assert.equal(await item.locator('.lucide-check').count(), 0)
  assert.deepEqual(await item.evaluate(n => {
    const style = getComputedStyle(n)
    return [style.color, style.backgroundColor]
  }), [ink, pressed ? down : fill])
  for (const icon of await item.locator('svg').all()) {
    assert.equal(await icon.evaluate(n => getComputedStyle(n).stroke), ink)
  }
}
