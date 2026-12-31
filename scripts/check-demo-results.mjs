import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4663, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4663/'
const browser = await chromium.launch({ channel: 'chrome' })
const pages = [
  'modal', 'action-button', 'split-button', 'toast', 'destructive-action-modal', 'banner', 'shaker',
  'collapse', 'checkbox', 'date-picker', 'time-picker', 'slider', 'range-slider', 'number-input',
  'radio-button', 'fieldset', 'filtri', 'foglio',
]

async function check(width, theme) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 700 })
  const unexpected = []
  for (const id of pages) {
    await page.goto(base + '#componenti/' + id)
    if (id === 'modal') await setTheme(page, theme)
    const article = page.locator('article.components')
    await page.waitForFunction(id => document.querySelector('article.components h1')?.innerText
      .toLowerCase().replaceAll(' ', '') === id.replaceAll('-', ''), id)
    await article.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    const outputs = article.locator('output')
    if (id === 'filtri' || id === 'foglio') {
      assert.equal(await outputs.count(), id === 'filtri' ? 2 : 1)
      for (const result of await outputs.all()) {
        assert.ok(await result.evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
          el.offsetWidth > 1 && el.offsetHeight > 1 && getComputedStyle(el).clipPath === 'none' && el.innerText.trim()))
      }
      continue
    }
    const extra = await article.evaluate(el => {
      const results = el.querySelectorAll('output:not([id]), .action-bar > span, .dose-actions > span, .fieldset-note > [role=status]')
      return [...results].filter(node => {
        const css = getComputedStyle(node)
        return css.position !== 'absolute' || css.clipPath !== 'inset(50%)' ||
          node.offsetWidth > 1 || node.offsetHeight > 1
      }).map(node => node.closest('section')?.getAttribute('aria-labelledby') || node.tagName)
    })
    if (extra.length) unexpected.push([id, extra])
    if (id === 'action-button') {
      const counter = article.locator('output[id]')
      assert.ok(await counter.evaluate(el => el.offsetWidth > 1 && el.innerText === '2 bicchieri'))
    }
    if (id === 'modal') {
      const rows = article.locator('.example-row')
      assert.equal(await rows.count(), 10)
      if (!await rows.evaluateAll(nodes => nodes.every(node =>
        node.children.length === 1 && node.firstElementChild.matches('button[aria-haspopup=dialog]') &&
        node.innerText === node.firstElementChild.innerText))) unexpected.push('modal')
    }
  }
  await page.close()
  assert.deepEqual(unexpected, [])
  console.log(width, theme, pages.length + ' pagine · comandi, valori dei controlli e risultati dei filtri OK')
}

try {
  for (const width of [1440, 390]) for (const theme of ['light', 'dark']) await check(width, theme)
} finally {
  await browser.close()
  await server?.close()
}
