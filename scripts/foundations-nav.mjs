import assert from 'node:assert/strict'

export async function openFoundations(page) {
  const nav = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
  const trigger = nav.getByRole('button')
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false')
  await trigger.tap()
  await nav.getByRole('link').first().waitFor()
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true')
}

// A row can already be in the accessibility tree while the opening scale
// still compresses its touch target to a few pixels.
export async function openFoundationsForTap(page) {
  await openFoundations(page)
  const nav = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
  const panel = nav.locator(':popover-open')
  await panel.evaluate(async el => {
    await new Promise(requestAnimationFrame)
    await Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished))
  })
  assert.ok(await nav.getByRole('link').evaluateAll(links => links.length > 0 && links.every(link =>
    link.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && link.getBoundingClientRect().height >= 48)),
  'Voci dei Fondamenti visibili e alte almeno 48 px prima del tocco')
}
