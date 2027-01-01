// Run after the Studio build with a Playwright path and an optional Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4485, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4485/'
const browser = await chromium.launch({ channel: 'chrome' })

function appearance(a) {
  const caption = document.getElementById(a.getAttribute('aria-describedby'))
  const bounds = caption.getBoundingClientRect()
  const text = a.querySelector('.button-content').getBoundingClientRect()
  const css = getComputedStyle(a)
  const label = getComputedStyle(caption)
  return [a.dataset.variant, a.dataset.size, css.font, css.padding, css.backgroundColor, css.color,
    label.font, label.color, text.top - bounds.bottom, a.querySelectorAll('.button-wave canvas').length]
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.goto(base + '#componenti/link')
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  const reference = await Promise.all(['prev', 'next'].map(rel =>
    page.locator('.component-pages a[rel=' + rel + ']').evaluate(appearance)))
  await page.goto(base + '#fondamenti/colori')
  const index = page.getByRole('navigation', { name: 'Fondamenti', exact: true })
  await index.waitFor()
  const topics = await index.locator('a').evaluateAll(links => links.map(a => [a.hash, a.textContent.trim()]))
  assert.equal(topics.length, 9)
  const nav = page.getByRole('navigation', { name: 'Sfoglia i fondamenti', exact: true })
  for (let i = 0; i < topics.length; i++) {
    const [href, title] = topics[i]
    await page.getByRole('heading', { name: title, level: 1, exact: true }).waitFor()
    assert.equal(new URL(page.url()).hash, href)
    assert.equal(await nav.count(), 1)
    assert.equal(await page.locator('article .next').count(), 0)
    await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
    await nav.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const prev = nav.locator('a[rel=prev]')
    const next = nav.locator('a[rel=next]')
    for (const [j, link, caption, arrow] of [[i - 1, prev, 'Precedente', 'left'], [i + 1, next, 'Successivo', 'right']]) {
      assert.equal(await link.count(), topics[j] ? 1 : 0)
      if (!topics[j]) continue
      assert.deepEqual([await link.getAttribute('href'), (await link.innerText()).replace(/\s+/g, ' ').trim()], topics[j])
      assert.equal(await link.getAttribute('data-variant'), 'ghost')
      assert.ok(await link.locator('.lucide-arrow-' + arrow).isVisible())
      assert.deepEqual(await link.evaluate(appearance), reference[Number(j > i)])
      assert.equal(await link.evaluate(a => {
        const label = document.getElementById(a.getAttribute('aria-describedby'))
        const rect = label.getBoundingClientRect()
        const text = a.querySelector('.button-content').getBoundingClientRect()
        const box = a.getBoundingClientRect()
        return label.checkVisibility({ opacityProperty: true }) && rect.bottom <= text.top &&
          box.left >= 0 && box.right <= innerWidth && a.scrollWidth <= a.clientWidth &&
          document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)?.closest('a') === a &&
          label.innerText
      }), caption, title)
    }
    if (!touch && i === 1) {
      const arrow = next.locator('svg')
      const start = await arrow.boundingBox()
      await next.hover()
      await page.waitForTimeout(720)
      assert.equal((await arrow.boundingBox()).x, start.x + 4)
      await page.mouse.move(0, 0)
      await page.waitForTimeout(420)
      assert.deepEqual(await arrow.boundingBox(), start)
      await prev.focus()
      await page.keyboard.press('Tab')
      assert.ok(await next.evaluate(a => a.matches(':focus-visible') && parseFloat(getComputedStyle(a).outlineWidth) >= 2))
    }
    if (i + 1 < topics.length) {
      if (touch) await next.tap()
      else await next.press('Enter')
    }
  }
  const back = nav.locator('a[rel=prev]')
  if (touch) await back.tap()
  else await back.press('Enter')
  await page.waitForURL(base + topics.at(-2)[0])
  assert.deepEqual(errors, [])
  console.log(width, theme, '9 Fondamenti, estremi, direzioni e ritorno OK')
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
