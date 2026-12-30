import { codePanel, codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4419, strictPort: true }, logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4419/#componenti/button')
  const article = page.locator('main article')
  await article.evaluate(el => Promise.all([document.fonts.ready, ...el.getAnimations().map(a => a.finished)]))
  for (const mode of ['light', 'dark']) {
    await setTheme(page, mode)
    const headings = await article.locator('h2').allInnerTexts()
    assert.deepEqual(headings, ['Dimensioni', 'Varianti', 'Solo icona', 'Prefisso e suffisso',
      'Angoli arrotondati', 'Larghezza completa', 'Disabilitato', 'Caricamento', 'Buone pratiche'])
    assert.equal(await article.locator('h1').innerText(), 'Button')
    assert.ok(await article.locator('.lead').isVisible())
    const blocks = article.locator(':scope > section')
    assert.equal(await blocks.count(), 9)
    const last = blocks.last()
    assert.equal(await last.locator('h2').first().innerText(), 'Buone pratiche')
    assert.doesNotMatch(await article.textContent(), /Quale controllo usare|Varianti e stati|Scambia/)
    assert.equal(await article.locator('.button-states').count(), 0)
    assert.equal(await article.locator('.button-loading-icon button[data-icon-only][aria-busy=true]:visible').count(), 3)
    assert.equal(await article.locator('.button-loading button').count(), 6)
    assert.equal(await article.locator('.button-loading [aria-busy=true][aria-disabled=true] .button-shaker:visible').count(), 6)
    assert.equal(await article.locator('.button-load, .button-load-icon').count(), 0)
    assert.equal(await article.locator('.button-disabled button:disabled:visible').count(), 4)
    assert.equal(await article.locator('.component-example button:disabled:not(.button-disabled button)').count(), 0)
    const dividers = article.locator(':scope > .loruni-separatore')
    assert.equal(await dividers.count(), 10)
    assert.ok(await dividers.evaluateAll(lines => lines.every(line => {
      const rect = line.getBoundingClientRect()
      const article = line.parentElement
      const next = line.nextElementSibling
      return line.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        rect.height === 1 && rect.width === article.getBoundingClientRect().width &&
        (next ? next.matches('section') && rect.bottom === next.getBoundingClientRect().top
          : rect.bottom === article.getBoundingClientRect().bottom)
    })))
    const spacing = await blocks.evaluateAll(sections => sections.map(section => {
      const css = getComputedStyle(section)
      const rule = getComputedStyle(section.previousElementSibling)
      return [rule.borderTopWidth, rule.borderTopStyle, rule.borderTopColor, css.paddingTop, css.paddingBottom]
    }))
    const [line, style, color, top, bottom] = spacing[0]
    assert.equal(line, '1px')
    assert.equal(style, 'solid')
    assert.notEqual(color, await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor))
    assert.ok(parseFloat(top) > 0 && top === bottom)
    for (const item of spacing) assert.deepEqual(item, spacing[0])
    assert.equal(await dividers.last().evaluate(el => getComputedStyle(el).borderTop), [line, style, color].join(' '))
    assert.equal(color, await article.locator('.example-frame').first().evaluate(el => getComputedStyle(el).borderTopColor))
    assert.ok(await article.locator(':scope > section').evaluateAll(nodes =>
      [nodes[0].parentElement, ...nodes].every(n => getComputedStyle(n).borderTopWidth === '0px' &&
        getComputedStyle(n).borderBottomWidth === '0px')))
    const nav = page.locator('article + nav.component-pages')
    assert.ok(await nav.isVisible())
    assert.equal(await nav.locator('a').count(), 1)
    assert.equal(await nav.locator('a[rel=next]').getAttribute('href'), '#componenti/link')
    for (const example of await article.locator('.component-example').all()) {
      assert.equal(await example.locator(codePanel).count(), 1)
      const toggle = codeToggle(example)
      await expectCode(toggle, false)
      const code = example.locator('pre code')
      assert.ok(await toggle.isVisible() && await code.isHidden())
      assert.ok(await example.locator('.loruni-button').first().isVisible())
      await toggle.press('Enter')
      await expectCode(toggle, true)
      assert.ok(await code.isVisible())
      assert.ok(await example.getByRole('button', { name: /^Copia codice/ }).isVisible())
      await toggle.press('Space')
      await expectCode(toggle, false)
      assert.ok(await code.isHidden())
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · gerarchia, divider, tastiera e direzione OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
