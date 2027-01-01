// Run after the Studio build with the existing Playwright installation.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const studio = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4416, strictPort: true } })
const url = 'http://127.0.0.1:4416/'
const levels = ['base', 'small', 'medium', 'large', 'tooltip', 'menu', 'modal', 'fullscreen']

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  await page.goto(url)
  const gallery = page.locator('.gallery')
  await gallery.waitFor()
  const cover = gallery.getByRole('link', { name: 'Materiali', exact: true })
  assert.ok(await cover.isVisible(), 'Materiali in Panoramica')
  assert.equal(await cover.getAttribute('href'), '#fondamenti/materiali')
  if (width < 700) await cover.tap()
  else await cover.press('Enter')
  await page.waitForURL(url + '#fondamenti/materiali')
  const heading = page.getByRole('heading', { name: 'Materiali', level: 1 })
  await heading.waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.deepEqual(await page.locator('article h2').allTextContents(),
    ['Scheda e suggerimento', 'Superficie', 'Fluttuante', 'Buone pratiche'])
  assert.equal(await page.locator('.reader nav [aria-current=page]').innerText(), 'Materiali')
  assert.equal(await page.locator('a[href="#fondamenti/ombre"]').count(), 0)
  for (const [i, title] of ['Superficie', 'Fluttuante'].entries()) {
    const group = page.locator('article section').filter({ has: page.getByRole('heading', { name: title, exact: true }) })
    assert.deepEqual(await group.locator('figcaption code').allTextContents(),
      levels.slice(i * 4, i * 4 + 4).map(id => 'material-' + id))
  }
  const styles = await page.evaluate(levels => levels.map(id => {
    const samples = document.querySelectorAll('article .material-grid .material-stage .material-' + id)
    if (samples.length !== 1) throw Error('Campioni material-' + id + ': ' + samples.length)
    const el = samples[0]
    const style = getComputedStyle(el)
    const rect = el.getBoundingClientRect()
    return {
      visible: el.checkVisibility({ opacityProperty: true }) && rect.width > 0 && rect.height > 0 &&
        rect.left >= 0 && rect.right <= innerWidth && el.scrollWidth <= el.clientWidth,
      radius: style.borderRadius, border: style.borderTopWidth, fill: style.backgroundColor, shadow: style.boxShadow,
    }
  }), levels)
  assert.ok(styles.every(s => s.visible && s.border === '1px' && s.fill !== 'rgba(0, 0, 0, 0)'))
  assert.deepEqual(styles.map(s => s.radius), ['8px', '8px', '12px', '16px', '8px', '16px', '16px', '24px'])
  assert.equal(styles[0].shadow, 'none')
  assert.equal(new Set(styles.map(s => s.shadow)).size, 8)
  const offsets = styles.map(s => Math.max(0, ...Array.from(s.shadow.matchAll(/0px (\d+)px \d+px/g), m => Number(m[1]))))
  assert.ok(offsets.every((y, i) => !i || y > offsets[i - 1]), String(offsets))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.goto(url + '#fondamenti/ombre')
  await heading.waitFor()
  assert.equal(await page.locator('.reader nav [aria-current=page]').getAttribute('href'), '#fondamenti/materiali')
  const next = page.getByRole('navigation', { name: 'Sfoglia i fondamenti' })
    .getByRole('link', { name: 'Dimensioni', exact: true })
  assert.equal(await next.count(), 1)
  assert.equal(await next.getAttribute('href'), '#fondamenti/dimensioni')
  assert.equal(await next.getAttribute('rel'), 'next')
  assert.equal(await next.getAttribute('data-variant'), 'ghost')
  assert.ok(await next.locator('.lucide-arrow-right').isVisible())
  assert.ok(await next.evaluate(a => {
    const caption = document.getElementById(a.getAttribute('aria-describedby'))
    return caption.innerText === 'Successivo' && caption.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  }))
  await next.click()
  await page.waitForURL(url + '#fondamenti/dimensioni')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Materiali, otto livelli, vecchio percorso e navigazione OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await studio.close()
}
