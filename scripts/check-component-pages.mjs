import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4262, strictPort: true }, logLevel: 'error',
})
const url = process.argv[3] || 'http://127.0.0.1:4262/'

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto(url + '#componenti')
  const entries = page.locator('main a[href^="#componenti/"]')
  await entries.first().waitFor()
  const pages = await entries.evaluateAll(nodes => nodes.map(a => [a.hash, a.innerText.trim()]))
  const link = pages.findIndex(([hash]) => hash === '#componenti/link')
  assert.deepEqual(pages.slice(link - 1, link + 7).map(item => item[1]),
    ['Button', 'Link', 'NavigationLink', 'Breadcrumbs', 'Action Button', 'Split Button', 'Switch', 'Text Input'])
  const nav = page.getByRole('navigation', { name: 'Sfoglia i componenti' })
  assert.equal(await nav.count(), 0)
  await entries.nth(link).click()

  async function inspect(index) {
    const [hash, name] = pages[index]
    await page.waitForURL(url + hash)
    await page.getByRole('heading', { level: 1, name, exact: true }).waitFor()
    assert.ok(await nav.isVisible(), name + ' · navigazione a fondo pagina')
    await nav.scrollIntoViewIfNeeded()
    const expected = []
    if (index > 0) expected.push(['prev', ...pages[index - 1]])
    if (index + 1 < pages.length) expected.push(['next', ...pages[index + 1]])
    assert.deepEqual(await nav.locator('a').evaluateAll(nodes =>
      nodes.map(a => [a.rel, a.hash, a.innerText.trim()])), expected)
    for (const [rel] of expected) {
      const a = nav.locator('a[rel=' + rel + ']')
      const arrow = a.locator(rel === 'prev' ? '.lucide-arrow-left' : '.lucide-arrow-right')
      assert.ok(await arrow.isVisible())
      const box = await a.boundingBox()
      assert.ok(box.height >= 48 && box.x >= 0 && box.x + box.width <= width)
      assert.ok(await a.evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
        el.scrollWidth <= el.clientWidth && getComputedStyle(el, '::before').content === 'none'))
    }
    if (expected.length === 2) {
      const left = await nav.locator('a[rel=prev]').boundingBox()
      const right = await nav.locator('a[rel=next]').boundingBox()
      assert.ok(left.x + left.width < right.x)
    }
  }

  await inspect(link)
  if (!touch) {
    await nav.locator('a[rel=next]').focus()
    await page.keyboard.press('Shift+Tab')
    assert.ok(await nav.locator('a[rel=prev]').evaluate(a =>
      a.matches(':focus-visible') && parseFloat(getComputedStyle(a).outlineWidth) >= 2))
    await page.keyboard.press('Enter')
    await inspect(link - 1)
    await page.goBack()
    await inspect(link)
  }
  for (const [start, step] of [[link, -1], [0, 1], [pages.length - 1, -1]]) {
    for (let i = start; pages[i + step]; i += step) {
      const anchor = nav.locator(step === 1 ? 'a[rel=next]' : 'a[rel=prev]')
      if (touch) await anchor.tap()
      else await anchor.click()
      await page.waitForURL(url + pages[i + step][0])
      await page.waitForFunction(() => document.activeElement === document.querySelector('main') && scrollY === 0)
      await inspect(i + step)
    }
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px ·', pages.length, 'schede OK')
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
