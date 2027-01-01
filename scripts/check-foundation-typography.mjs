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

// Read the public stylesheet independently of the labels and copyable snippets.
function inspect(scale) {
  const sheet = document.querySelector('link[href="/design-system.css"]').sheet
  const root = [...sheet.cssRules].find(rule => rule.selectorText === ':root').style
  const samples = [...document.querySelectorAll('article .specimen')]
  const fonts = [...root].filter(name => /^--font-(brand|ui)-/.test(name))
  const issues = []
  const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    el.offsetWidth > 0 && el.offsetHeight > 0 && el.getBoundingClientRect().right <= innerWidth &&
    el.getBoundingClientRect().left >= 0 && el.scrollWidth <= el.clientWidth + 1
  const classes = []
  for (const row of samples) {
    const sample = row.querySelector('span[class^="type-"]')
    const name = sample.className.slice(5)
    const field = key => root.getPropertyValue('--typography-' + name + '-' + key).trim()
    const size = parseFloat(field('font-size')) * 16
    const leading = parseFloat(field('line-height')) * 16
    const family = name.startsWith('brand-') ? 'Instrument Serif' : 'Arimo'
    const style = getComputedStyle(sample)
    const loaded = [...document.fonts].some(face => face.family.replace(/["']/g, '') === family &&
      face.status === 'loaded' && face.style === field('font-style'))
    const selector = row.querySelector('code')
    const metrics = row.querySelector('small')
    if (!loaded || style.fontFamily.split(',')[0].replace(/["']/g, '') !== family ||
      style.fontSize !== size * scale + 'px' || style.lineHeight !== leading * scale + 'px' ||
      style.fontStyle !== field('font-style') || style.fontWeight !== field('font-weight') ||
      selector.innerText !== '.' + sample.className ||
      metrics.innerText !== size + ' px / ' + leading + ' px · Peso ' + field('font-weight') ||
      ![sample, selector, metrics].every(visible)) issues.push(name)
    classes.push('--font-' + name)
  }
  return { issues, classes: classes.sort(), fonts: fonts.sort(), overflow: document.documentElement.scrollWidth > innerWidth }
}

async function check(width, height) {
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
  const activate = async el => touch ? el.tap() : el.press('Enter')
  for (const theme of ['light', 'dark']) {
    await page.goto(base + '#fondamenti/tipografia')
    const article = page.locator('article')
    await article.getByRole('heading', { name: 'Tipografia', level: 1 }).waitFor()
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.deepEqual(await article.locator('h2').allTextContents(), ['Gerarchia', 'Instrument Serif', 'Arimo', 'Buone pratiche'])
    const blocks = article.locator('.component-example')
    const example = ['ui-label-m', 'brand-display-m', 'brand-editorial-l', 'ui-body-m']
    for (const name of example) assert.ok(await blocks.first().locator('.type-' + name).isVisible())
    assert.equal(await blocks.nth(1).locator('.specimen').count(), 9)
    assert.equal(await blocks.nth(2).locator('.specimen').count(), 13)
    for (const scale of [1, 2]) {
      await page.evaluate(n => { document.documentElement.style.fontSize = n * 100 + '%' }, scale)
      const result = await page.evaluate(inspect, scale)
      assert.deepEqual(result.issues, [], [width, theme, scale].join(' · '))
      assert.deepEqual(result.classes, result.fonts)
      assert.equal(result.overflow, false)
    }
    await page.evaluate(() => { document.documentElement.style.fontSize = '' })
    for (const [index, section] of (await blocks.all()).entries()) {
      const toggle = section.getByRole('button', { name: 'Variabili CSS', exact: true })
      await expectCode(toggle, false)
      await activate(toggle)
      await expectCode(toggle, true)
      const code = section.locator('pre code[data-language=css]')
      const source = await code.innerText()
      const expected = await page.evaluate(({ index, example }) => {
        const sheet = document.querySelector('link[href="/design-system.css"]').sheet
        const root = [...sheet.cssRules].find(rule => rule.selectorText === ':root').style
        const prefix = index === 1 ? '--font-brand-' : '--font-ui-'
        const names = index ? [...root].filter(key => key.startsWith(prefix)) : example.map(key => '--font-' + key)
        return names.map(key => [key, root.getPropertyValue(key).trim()]).sort()
      }, { index, example })
      const copied = await page.evaluate(text => {
        const sheet = new CSSStyleSheet()
        sheet.replaceSync(text)
        const rule = sheet.cssRules[0]
        if (sheet.cssRules.length !== 1 || rule.selectorText !== ':root') throw Error('CSS')
        return [...rule.style].map(key => [key, rule.style.getPropertyValue(key).trim()]).sort()
      }, source)
      assert.deepEqual(copied, expected)
      const copy = section.getByRole('button', { name: /^Copia codice/ })
      await activate(copy)
      await copy.locator('.lucide-check').waitFor()
      assert.equal(await page.evaluate(() => window.written), source)
      await copy.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
      if (index === 2) {
        await page.evaluate(() => { window.deny = true })
        await activate(copy)
        await section.getByText(/Copia manualmente/).waitFor()
        assert.ok(await copy.locator('.lucide-check').isHidden())
        await page.evaluate(() => { window.deny = false })
      }
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    await activate(article.getByRole('link', { name: 'Gradienti', exact: true }))
    await article.getByRole('heading', { name: 'Gradienti', level: 1 }).waitFor()
    assert.equal(await article.locator('.specimen').count(), 0)
    assert.deepEqual(errors, [])
    console.log(width, theme, '22 stili, 100% e 200%, copia e rifiuto, Gradienti OK')
  }
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
