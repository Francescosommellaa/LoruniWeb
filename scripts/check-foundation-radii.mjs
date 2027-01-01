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
  const box = el => el.getBoundingClientRect()
  const radius = el => parseFloat(getComputedStyle(el).borderRadius)
  const outer = document.querySelector('article .geometry .outer')
  const inner = outer.firstElementChild
  const rows = kind => [...document.querySelectorAll('article .scale.' + kind + ' > div')].map(row => {
    const [name, sample, label] = row.children
    for (const el of row.children) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
          !box(el).width || !box(el).height || box(el).left < box(row).left ||
          box(el).right > box(row).right || el.scrollWidth > el.clientWidth) throw Error(row.innerText)
    }
    const rect = box(sample)
    if (getComputedStyle(sample).backgroundColor === 'rgba(0, 0, 0, 0)') throw Error(name.innerText)
    // A height of 48 px would make 2XL and Full look identical.
    if (kind === 'radius' && Math.min(rect.height, rect.width) <= 48 * scale) throw Error('2XL = Full')
    return [name.innerText, label.innerText, kind === 'radius' ? radius(sample) : rect.height]
  })
  return {
    radii: [radius(outer), radius(inner)],
    distances: ['left', 'top', 'right', 'bottom'].map(side => Math.abs(box(outer)[side] - box(inner)[side])),
    fits: document.documentElement.scrollWidth <= innerWidth && box(outer).width <= box(outer.parentElement).width,
    radius: rows('radius'), border: rows('border'),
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
  await page.goto(base + '#fondamenti/raggi')
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Raggi e bordi', level: 1 }).waitFor()
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  await article.evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)))
  assert.deepEqual(await article.locator('h2').allTextContents(), ['Raggi concentrici', 'Raggi', 'Bordi', 'Buone pratiche'])
  assert.equal(await article.locator('.geometry strong').innerText(), '24 px − 8 px = 16 px')
  assert.equal(await article.locator('.geometry .outer').innerText(), '16 px')
  const practices = await article.locator('.documentation-practices').innerText()
  for (const item of ['Compact', 'Default', 'Touch', 'Large', '48 px', 'Checkbox', '6 px', '--radius-indicator']) {
    assert.ok(practices.includes(item), item)
  }
  const groups = await page.evaluate(() => {
    const sheet = document.querySelector('link[href="/design-system.css"]').sheet
    const root = [...sheet.cssRules].find(r => r.selectorText === ':root').style
    const group = kind => [...root].filter(key => key.startsWith('--dimensions-' + kind + '-'))
    return [['--dimensions-radius-2xl', '--dimensions-spacing-8', '--dimensions-radius-xl'],
      group('radius'), group('border')].map(names => names.map(name => [name, root.getPropertyValue(name).trim()]))
  })
  assert.deepEqual(groups.map(g => g.length), [3, 8, 2])
  for (const scale of [2, 1]) {
    const rows = (kind, values, factor) => Object.entries(values).map(([name, value]) =>
      ['--dimensions-' + kind + '-' + name, value + ' px', value * factor])
    assert.deepEqual(await page.evaluate(geometry, scale), {
      radii: [24 * scale, 16 * scale], distances: Array(4).fill(8 * scale), fits: true,
      radius: rows('radius', { none: 0, xs: 2, s: 4, m: 8, l: 12, xl: 16, '2xl': 24, full: 9999 }, scale),
      border: rows('border', { default: 1, strong: 2 }, 1),
    })
  }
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
  await activate(article.getByRole('link', { name: 'Materiali', exact: true }))
  await article.getByRole('heading', { name: 'Materiali', level: 1 }).waitFor()
  assert.equal(await article.locator('.geometry, .scale.radius, .scale.border, [id^="fondamenti/raggi/"]').count(), 0)
  assert.deepEqual(errors, [])
  console.log(width, theme, 'profili, 8 raggi e 2 bordi al 100% e 200%, pannelli, copia e Materiali OK')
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
