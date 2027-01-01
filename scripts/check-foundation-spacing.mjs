// Run after the Studio build with a Playwright path and an optional Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
})
const base = process.argv[3] || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })

function measures() {
  const rect = el => el.getBoundingClientRect()
  const visible = el => {
    const box = rect(el)
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && box.height > 0 &&
      box.width > 0 && box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth
  }
  const drinks = [...document.querySelectorAll('article .spacing-menu > div')]
  const items = drinks.map(item => {
    const title = item.querySelector('dt')
    const ingredients = item.querySelector('dd')
    if (!visible(title) || !visible(ingredients)) throw Error(item.innerText)
    return rect(ingredients).top - rect(title).bottom
  })
  const gap = rect(drinks[1]).top - rect(drinks[0]).bottom
  const rows = [...document.querySelectorAll('article .scale.spacing > div')].map(row => {
    const bar = row.querySelector('i')
    const code = row.querySelector('code')
    const label = row.querySelector('span')
    const size = rect(bar).width
    if (!visible(row) || !visible(code) || !visible(label) || (size && (!visible(bar) ||
        getComputedStyle(bar).backgroundColor === 'rgba(0, 0, 0, 0)'))) throw Error(row.innerText)
    return [code.innerText, label.innerText, size]
  })
  return { items, gap, rows, fits: document.documentElement.scrollWidth <= innerWidth }
}

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) {
      if (window.deny) throw Error('denied')
      window.written = text
    } } })
  })
  const activate = el => touch ? el.tap() : el.press('Enter')
  await page.goto(base + '#fondamenti/spaziature')
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Spaziature', level: 1 }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  assert.deepEqual(await article.locator('h2').allTextContents(), ['Distanze nella carta', 'Scala', 'Buone pratiche'])
  assert.equal(await article.locator('.documentation-practices dt:visible').count(), 4)
  const tokens = await page.evaluate(() => {
    const sheet = document.querySelector('link[href="/design-system.css"]').sheet
    const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
    return [...root].filter(key => key.startsWith('--dimensions-spacing-')).map(key => [key, root.getPropertyValue(key).trim()])
  })
  assert.equal(tokens.length, 14)
  for (const scale of [2, 1]) {
    await page.evaluate(n => { document.documentElement.style.fontSize = n * 100 + '%' }, scale)
    assert.deepEqual(await page.evaluate(measures), {
      items: [8 * scale, 8 * scale], gap: 32 * scale, fits: true,
      rows: tokens.map(([name, value]) => [name, parseFloat(value) * 16 + ' px', parseFloat(value) * 16 * scale]),
    })
  }
  const blocks = article.locator('.component-example')
  const toggles = article.getByRole('button', { name: 'Variabili CSS', exact: true })
  assert.equal(await toggles.count(), 2)
  for (const [index, section] of (await blocks.all()).entries()) {
    const toggle = toggles.nth(index)
    await expectCode(toggle, false)
    await activate(toggle)
    await expectCode(toggle, true)
    const source = await section.locator('pre code[data-language=css]').innerText()
    const expected = index ? tokens : tokens.filter(([key]) => /-(8|32)$/.test(key))
    assert.equal(source, [':root {', ...expected.map(([k, v]) => '  ' + k + ': ' + v + ';'), '}'].join('\n'))
    const copy = section.getByRole('button', { name: /^Copia codice/ })
    await activate(copy)
    await copy.locator('.lucide-check').waitFor()
    assert.equal(await page.evaluate(() => window.written), source)
    await copy.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
  }
  await expectCode(toggles.first(), true)
  await toggles.first().press('Space')
  await expectCode(toggles.first(), false)
  await expectCode(toggles.last(), true)
  await page.evaluate(() => { window.deny = true })
  const copy = blocks.last().getByRole('button', { name: /^Copia codice/ })
  await activate(copy)
  await blocks.last().getByText(/Copia manualmente/).waitFor()
  assert.ok(await copy.locator('.lucide-check').isHidden())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await activate(article.getByRole('link', { name: 'Raggi e bordi', exact: true }))
  await article.getByRole('heading', { name: 'Raggi e bordi', level: 1 }).waitFor()
  assert.equal(await article.locator('.spacing-menu, .scale.spacing, [id^="fondamenti/spaziature/"]').count(), 0)
  assert.deepEqual(errors, [])
  console.log(width, theme, '8 e 32, 14 misure al 100% e 200%, pannelli, copia e Raggi OK')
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
