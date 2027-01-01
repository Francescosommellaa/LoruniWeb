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

function geometry(scale) {
  document.documentElement.style.fontSize = scale * 100 + '%'
  const card = document.querySelector('article .dimension-study')
  const link = card.querySelector('a')
  const icon = link.querySelector('svg')
  const visible = el => {
    const rect = el.getBoundingClientRect()
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && rect.height > 0 &&
      rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth && el.scrollWidth <= el.clientWidth
  }
  const rows = kind => [...document.querySelectorAll('article .scale.' + kind + ' > div')].map(row => {
    const sample = row.querySelector('i')
    const code = row.querySelector('code')
    const label = row.querySelector('span')
    if (![row, sample, code, label].every(visible)) throw Error(code.textContent)
    return [code.innerText, label.innerText, sample.offsetHeight,
      kind === 'icon' ? sample.offsetWidth : parseFloat(getComputedStyle(sample).borderRadius)]
  })
  return {
    fits: document.documentElement.scrollWidth <= innerWidth && [card, link, icon, ...card.querySelectorAll('small, strong')].every(visible),
    target: [link.offsetHeight, icon.clientWidth, icon.clientHeight],
    heights: rows('control-height'), icons: rows('icon'),
  }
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
  await page.goto(base + '#fondamenti/dimensioni')
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Dimensioni', level: 1 }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  assert.deepEqual(await article.locator('h2').allTextContents(),
    ['Icona e area attiva', 'Altezza dei controlli', 'Icone', 'Buone pratiche'])
  const sample = article.locator('.dimension-study')
  assert.deepEqual(await sample.locator('strong').allTextContents(), ['24 px', '48 px'])
  assert.equal(await article.locator('.documentation-practices dt:visible').count(), 4)
  const groups = await page.evaluate(() => {
    const sheet = document.querySelector('link[href="/design-system.css"]').sheet
    const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
    const group = kind => [...root].filter(key => key.startsWith('--dimensions-' + kind + '-'))
    return [['--dimensions-icon-l', '--dimensions-control-height-touch'], group('control-height'), group('icon')]
      .map(names => names.map(name => [name, root.getPropertyValue(name).trim()]))
  })
  assert.deepEqual(groups.map(g => g.length), [2, 4, 4])
  for (const scale of [2, 1]) {
    const rows = (kind, values) => Object.entries(values).map(([name, [size, second]]) =>
      ['--dimensions-' + kind + '-' + name, size + ' px', size * scale, second * scale])
    assert.deepEqual(await page.evaluate(geometry, scale), {
      fits: true, target: [48 * scale, 24 * scale, 24 * scale],
      heights: rows('control-height', { compact: [32, 8], default: [40, 12], touch: [48, 12], large: [56, 16] }),
      icons: rows('icon', { s: [16, 16], m: [20, 20], l: [24, 24], xl: [32, 32] }),
    })
  }
  const link = sample.getByRole('link', { name: 'Taglie', exact: true })
  const destination = '#componenti/navigation-link/dimensioni'
  assert.equal(await link.getAttribute('href'), destination)
  assert.equal(await link.getAttribute('data-size'), 'large')
  await link.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const box = await link.boundingBox()
  const edge = { x: 6, y: box.height / 2 }
  assert.ok(await link.evaluate((a, point) => {
    const rect = a.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.x + point.x, rect.y + point.y)
    return hit?.closest('a') === a && rect.x + point.x < a.querySelector('.button-content').getBoundingClientRect().left
  }, edge))
  if (touch) await link.tap({ position: edge })
  else await link.press('Enter')
  await page.waitForURL(base + destination)
  const heading = page.locator('h2[id="componenti/navigation-link/dimensioni"]')
  await heading.waitFor()
  assert.ok(await heading.evaluate(el => el === document.activeElement))
  await page.goBack()
  await page.waitForURL(base + '#fondamenti/dimensioni')
  await link.waitFor()
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  const blocks = article.locator('.component-example')
  const toggles = article.getByRole('button', { name: 'Variabili CSS', exact: true })
  assert.equal(await toggles.count(), 3)
  assert.equal(await blocks.count(), 3)
  for (const [index, section] of (await blocks.all()).entries()) {
    const toggle = toggles.nth(index)
    await expectCode(toggle, false)
    await activate(toggle)
    await expectCode(toggle, true)
    const source = await section.locator('pre code[data-language=css]').innerText()
    const expected = groups[index]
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
  await activate(article.getByRole('link', { name: 'Movimento', exact: true }))
  await article.getByRole('heading', { name: 'Movimento', level: 1 }).waitFor()
  assert.equal(await article.locator('.dimension-study, .scale.control-height, .scale.icon, [id^="fondamenti/dimensioni/"]').count(), 0)
  assert.deepEqual(errors, [])
  console.log(width, theme, 'NavigationLink, 4 altezze e 4 icone al 100% e 200%, pannelli, copia e Movimento OK')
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
