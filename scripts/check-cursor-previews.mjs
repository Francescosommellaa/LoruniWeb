import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/cursor'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
  await page.goto(url)
  const stage = page.locator('.smoke-stage')
  const next = stage.getByRole('button', { name: 'Cambia scena' })
  await next.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  const tiles = page.locator('[data-preview]')
  const states = ['rest', 'hover', 'press', 'text', 'image', 'card', 'link', 'drag', 'disabled']
  assert.equal(await tiles.count(), states.length)
  for (const [i, state] of states.entries()) {
    const tile = tiles.nth(i)
    assert.equal(await tile.getAttribute('data-preview'), state)
    const icon = tile.locator('.preview-symbol')
    assert.match(await icon.getAttribute('src'), new RegExp('/cursor-' + state + '-'))
    assert.ok(await icon.evaluate(async (img, size) => {
      await img.decode()
      return img.naturalWidth === size && img.naturalHeight === size &&
        img.getBoundingClientRect().width >= 32 && getComputedStyle(img).opacity === '1'
    }, state === 'text' ? 24 : 32), state)
    await tile.hover()
    await page.waitForTimeout(330)
    assert.equal(await page.locator('[data-playing]').count(), 1)
    assert.ok(await tile.evaluate(el => el.hasAttribute('data-playing')))
    const point = tile.locator('.preview-point')
    const from = await point.boundingBox()
    await page.waitForTimeout(660)
    const to = await point.boundingBox()
    assert.ok(Math.abs(from.x - to.x) > 12, state)
    assert.ok(await icon.evaluate(img => Number(getComputedStyle(img).opacity) > .9))
  }
  await page.waitForTimeout(1900)
  assert.equal(await page.locator('[data-playing]').count(), 0)
  await page.mouse.move(0, 0)
  await tiles.first().focus()
  await page.keyboard.press('Enter')
  assert.ok(await tiles.first().evaluate(el => el.hasAttribute('data-playing')))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('[data-playing]').waitFor({ state: 'detached', timeout: 250 })
  await tiles.nth(1).hover()
  assert.ok(await tiles.evaluateAll(nodes => nodes.every(el => el.getAnimations({ subtree: true }).length === 0)))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await page.locator('[data-playing]').count(), 0)
  for (const width of [390, 320]) {
    const mobile = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: true })
    await mobile.goto(url)
    const drag = mobile.locator('[data-preview="drag"]')
    await drag.tap()
    assert.ok(await drag.evaluate(el => el.hasAttribute('data-playing') && document.documentElement.scrollWidth <= innerWidth))
    assert.equal(await mobile.locator('.cursor-lens').count(), 0)
    await mobile.close()
  }
  console.log('Anteprime PASS, nove SVG, movimento, ritorno, tastiera, preferenza ridotta e touch emulato')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
