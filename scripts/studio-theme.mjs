import assert from 'node:assert/strict'

// Select the real header control without scrolling the view under test.
export async function setTheme(page, label) {
  const dark = /^(dark|scuro|fondo scuro)$/i.test(label)
  assert.ok(dark || /^(light|chiaro|fondo chiaro)$/i.test(label))
  const toggle = page.locator('header').getByRole('radio', { name: dark ? 'Scuro' : 'Chiaro', exact: true })
  if (!await toggle.isChecked()) await toggle.evaluate(input => input.click())
  await page.waitForFunction(value => document.documentElement.dataset.surface === value, dark ? 'dark' : 'light')
  await page.evaluate(async () => {
    await document.activeViewTransition?.finished
  })
  assert.equal(await toggle.isChecked(), true)
}

// A second independent example used to supply fresh values and an untouched pointer.
export async function freshExample(page) {
  const hash = await page.evaluate(() => location.hash)
  await page.mouse.move(0, 0)
  await page.evaluate(() => { location.hash = '#componenti' })
  await page.locator('article .index-group').first().waitFor()
  await page.evaluate(route => { location.hash = route }, hash)
  await page.locator('article:not(:has(.index-group))').waitFor()
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
}

export function fieldGuide(page, label) {
  const theme = /^(dark|scuro|fondo scuro)$/i.test(label) ? 'dark' : 'light'
  return page.locator('html[data-surface=' + theme + '] article.component-documentation')
}
