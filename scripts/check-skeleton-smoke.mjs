import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4554, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })
const base = process.argv[3] || 'http://127.0.0.1:4554/'
const moving = nodes => nodes.map(n => n.getAnimations({ subtree: true }).length)

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
  await page.goto(base + '#componenti/skeleton')
  const guide = page.locator('.skeleton-guide')
  const items = guide.locator('.loruni-skeleton')
  const first = items.first()
  await first.waitFor()
  await page.evaluate(() => document.fonts.ready)
  // Inspect real time beyond both the old 1260 ms pass and a full Button flow.
  await page.waitForTimeout(4100)
  const expected = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0]
  assert.deepEqual(await items.evaluateAll(moving), expected, 'Fumo continuo e campioni statici')
  const control = guide.getByRole('switch').first()
  const toggle = () => width < 700 ? control.tap() : control.press('Space')
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    assert.deepEqual(await items.evaluateAll(moving), expected)
    assert.equal(await items.locator('svg feTurbulence').count(), 8)
    assert.ok(await items.evaluateAll(nodes => nodes.every(node => {
      const smoke = node.querySelector('svg')
      return getComputedStyle(node).overflow === 'clip' && (!smoke || (
        smoke.checkVisibility({ opacityProperty: true }) && smoke.getBoundingClientRect().width >= node.offsetWidth &&
        smoke.querySelector('rect').getAttribute('filter') === 'url(#' + smoke.querySelector('filter').id + ')'))
    })))
    const box = await first.boundingBox()
    const before = await first.screenshot()
    await page.waitForTimeout(550)
    assert.notDeepEqual(await first.screenshot(), before, 'La trama deve muoversi')
    assert.deepEqual(await first.boundingBox(), box)
    await toggle()
    assert.deepEqual((await items.evaluateAll(moving)).slice(0, 2), [0, 0])
    assert.equal(await first.locator('svg').count(), 0)
    assert.equal(await first.innerText(), 'Luna')
    await toggle()
    assert.deepEqual(await items.evaluateAll(moving), expected)
  }
  await page.emulateMedia({ forcedColors: 'active' })
  assert.deepEqual(await items.evaluateAll(moving), expected.map(() => 0))
  await page.emulateMedia({ forcedColors: 'none' })
  assert.deepEqual(await items.evaluateAll(moving), expected.map(() => 0))
  await toggle()
  await toggle()
  assert.deepEqual((await items.evaluateAll(moving)).slice(0, 2), [1, 1])
  await page.close()
  console.log(width, 'px · fumo continuo, arresto, due temi e variante statica OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
