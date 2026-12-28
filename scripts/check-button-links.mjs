import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4264, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4264/'

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  const nav = page.getByRole('navigation', { name: 'Sfoglia i componenti' })
  const button = url + '#componenti/button'
  await page.goto(button)
  const sizes = page.getByRole('link', { name: 'Dimensioni dei controlli' })
  await sizes.waitFor()
  assert.equal(await sizes.count(), 1)
  const top = async locator => locator.evaluate(el => el.getBoundingClientRect().top + scrollY)
  assert.ok(await top(sizes) > await top(page.getByRole('heading', { name: 'Dimensioni', exact: true })) &&
    await top(sizes) < await top(page.getByRole('heading', { name: 'Varianti e stati' })), 'Rimando vicino alle dimensioni')
  assert.equal(await sizes.locator('svg.lucide-arrow-right').count(), 0)
  assert.equal(await page.locator('article .next').count(), 0)
  if (touch) await sizes.tap()
  else await sizes.click()
  await page.waitForURL(url + '#fondamenti/dimensioni')
  await page.locator('.scale').first().waitFor()
  await page.goBack()
  await sizes.waitFor()

  async function follow(direction, hash) {
    await nav.scrollIntoViewIfNeeded()
    const caption = nav.getByText(direction, { exact: true })
    assert.ok(await caption.isVisible())
    const box = await caption.boundingBox()
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.height > 0)
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    if (touch) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
    await page.waitForURL(url + hash)
    await page.locator('main:focus').waitFor()
  }
  assert.deepEqual(await nav.locator('a').allInnerTexts(), ['Link'])
  assert.equal(await nav.getByText('Precedente', { exact: true }).count(), 0)
  await follow('Successivo', '#componenti/link')
  assert.ok(await nav.getByText('Successivo', { exact: true }).isVisible())
  await follow('Precedente', '#componenti/button')
  await page.close()
  console.log(width, 'px · Dimensioni, Successivo e Precedente OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    try { await check(...size) } catch (error) {
      console.error(size, error)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
