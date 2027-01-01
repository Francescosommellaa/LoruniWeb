import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { openFoundations } from './foundations-nav.mjs'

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
  const heading = page.getByRole('heading', { name: 'Button', level: 1, exact: true })
  await heading.waitFor()
  assert.equal(await page.locator('article .next').count(), 0)
  assert.equal(await page.locator('article a[href="#componenti"], article .components-link').count(), 0)
  assert.equal(await page.locator('article a[href^="#fondamenti"], article .button-size-reference').count(), 0)
  assert.equal(await page.getByRole('link', { name: 'Dimensioni dei controlli' }).count(), 0)
  const menu = page.locator('header nav')
  const index = menu.locator('a[href="#componenti"]')
  assert.ok(await index.isVisible())
  assert.equal(await index.innerText(), 'Componenti')
  assert.equal(await index.getAttribute('aria-current'), 'page')
  const visit = link => touch ? link.tap() : link.click()
  await visit(index)
  await page.waitForURL(url + '#componenti')
  await visit(page.locator('main a[href="#componenti/button"]'))
  await heading.waitFor()
  await visit(menu.locator('a[href="#fondamenti"]'))
  if (touch) await openFoundations(page)
  const sizes = page.locator('.reader nav a[href="#fondamenti/dimensioni"]')
  assert.ok(await sizes.isVisible())
  await visit(sizes)
  await page.waitForURL(url + '#fondamenti/dimensioni')
  await page.locator('.scale').first().waitFor()
  await page.goBack()
  if (touch) await openFoundations(page)
  await sizes.waitFor()
  await page.goBack()
  await heading.waitFor()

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
