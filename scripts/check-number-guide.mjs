import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'
import { paint, ratio } from './disabled-contrast.mjs'
import { disabledInk, checkGrayText } from './disabled-reference.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4912, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4912/'
const browser = await chromium.launch({ channel: 'chrome' })
const sections = ['dimensioni', 'contatore', 'affissi', 'valute', 'percentuali', 'arrotondati',
  'ricetta', 'magazzino', 'disabled', 'validazione', 'sola-lettura', 'guida']

function compile(examples) {
  const files = []
  try {
    for (const code of examples) {
      const file = 'src/number-' + randomUUID() + '.tsx'
      writeFileSync(file, code, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'),
      '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2023',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) { window.copied = text },
  } }))
  const route = base + '#componenti/number-input'
  await page.goto(route)
  const article = page.locator('article')
  await article.getByRole('heading', { name: 'Number Input', level: 1 }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.deepEqual(await article.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    sections.map(id => 'componenti/number-input/' + id))
  assert.equal(await article.locator('a[href="#componenti"]').count(), 0)
  const blocks = article.locator('.component-example')
  assert.equal(await blocks.count(), sections.length - 1)
  for (const id of sections) {
    await page.goto(route + '/' + id)
    await page.waitForFunction(hash => document.activeElement?.id === hash, 'componenti/number-input/' + id)
    assert.ok(await article.locator('h2:focus').isVisible())
  }
  await page.goto(route)
  const requests = []
  page.on('request', r => {
    if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType()) || new URL(r.url()).origin !== new URL(base).origin)
      requests.push(r.url())
  })
  const block = id => article.locator('section[aria-labelledby="componenti/number-input/' + id + '"]')
  const field = name => article.getByRole('spinbutton', { name, exact: true })
  const press = async name => {
    const button = article.getByRole('button', { name, exact: true })
    if (touch) await button.tap()
    else await button.click()
  }

  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const inputs = article.getByRole('spinbutton')
    const geometry = await inputs.evaluateAll(nodes => nodes.map(field => {
      const css = getComputedStyle(field)
      const box = field.getBoundingClientRect()
      const left = box.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft)
      const right = box.right - parseFloat(css.borderRightWidth) - parseFloat(css.paddingRight)
      const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      const parts = [...field.parentElement.querySelectorAll('.input-affix, button')].filter(visible)
      const clear = parts.every(part => {
        const rect = part.getBoundingClientRect()
        return rect.width > 0 && rect.left >= box.left && rect.right <= box.right &&
          (rect.right <= left || rect.left >= right) && part.scrollWidth <= part.clientWidth
      })
      return { label: field.labels[0]?.innerText, room: right - left, clear,
        shown: field.labels.length === 1 && visible(field) && box.right <= innerWidth && box.left >= 0 }
    }))
    assert.deepEqual(geometry.filter(g => !g.shown || !g.clear || g.room < 48), [], 'Area di scrittura disponibile')
    for (const id of ['dimensioni', 'contatore']) {
      assert.deepEqual(await block(id).getByRole('spinbutton').evaluateAll(nodes => nodes.map(n => n.offsetHeight)),
        touch ? [48, 48, 48] : [32, 40, 48])
    }
    const disabled = block('disabled').locator('[data-example=disabled]')
    assert.equal(await disabled.getByRole('spinbutton').count(), 2)
    assert.equal(await disabled.locator(':enabled').count(), 0)
    await codeToggle(block('magazzino')).focus()
    await page.keyboard.press('Tab')
    assert.ok(await codeToggle(block('disabled')).evaluate(el => el.matches(':focus-visible')))
    for (const el of await disabled.locator('input, .input-affix, .number-step svg').all()) {
      assert.deepEqual((await paint(el)).ink, disabledInk(theme))
    }
    await page.emulateMedia({ forcedColors: 'active' })
    await checkGrayText(disabled.locator('.field-label, input, .input-affix, .number-step svg'))
    await page.emulateMedia({ forcedColors: 'none' })

    const temp = field('Temperatura')
    await temp.focus()
    const unit = temp.locator('..').getByText('°C', { exact: true })
    assert.ok(await unit.isVisible() && await temp.evaluate(el =>
      el.ariaDescribedByElements.some(part => part.innerText === '°C')))
    await temp.fill('-3,5')
    await temp.press('ArrowDown')
    await temp.blur()
    assert.equal(await temp.inputValue(), '-4')
    const table = field('Tavolo')
    await table.fill('7')
    await press('Cancella Tavolo')
    assert.equal(await table.inputValue(), '')
    assert.ok(await table.locator('..').getByText('N°', { exact: true }).isVisible())
    const percent = field('Gradazione')
    await percent.fill('12,5')
    await percent.blur()
    assert.equal(await percent.inputValue(), '12,5%')
    const servings = field('Dosi da preparare')
    const lime = field('Succo di lime')
    await servings.fill('3')
    await servings.press('Enter')
    assert.equal(await lime.inputValue(), '60')
    await servings.fill('13')
    await servings.press('Enter')
    assert.equal(await servings.getAttribute('aria-invalid'), 'true')
    assert.equal(await lime.inputValue(), '60')
    await servings.press('Escape')
    assert.equal(await servings.inputValue(), '3')
    await press('Aumenta Dosi da preparare')
    assert.equal(await lime.inputValue(), '80')
    assert.ok(!await lime.isEditable())
    const readOnly = await paint(lime)
    assert.ok(ratio(readOnly.ink, readOnly.fill) >= 4.5)
    const price = field('Prezzo')
    const divider = price.locator('..').locator('.action-decrement')
    assert.ok(await divider.evaluate(el => {
      const line = getComputedStyle(el, '::after')
      return line.content !== 'none' && parseFloat(line.borderInlineEndWidth) === 1 &&
        parseFloat(line.top) >= 8 && parseFloat(line.bottom) >= 8 && parseFloat(line.height) > 0
    }), 'Divisore corto tra i passi')
    await press('Verifica')
    assert.ok(await article.locator('form button[data-confirmed]').isVisible())
    await press('Aumenta Bicchieri')
    assert.equal(await article.locator('form button[data-confirmed]').count(), 0)
    await press('Ripristina')
    const snippets = []
    for (const demo of await blocks.all()) {
      const toggle = codeToggle(demo)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await demo.locator('pre code').innerText()
      assert.equal(code.match(/<NumberInput\b/g)?.length, await demo.getByRole('spinbutton').count())
      await page.evaluate(() => { window.copied = null })
      const copy = demo.getByRole('button', { name: /^Copia codice/ })
      await copy.press('Enter')
      await page.waitForFunction(() => window.copied !== null)
      assert.equal(await page.evaluate(() => window.copied), code)
      assert.ok(await copy.isDisabled() && await copy.getAttribute('data-confirmed') === 'true')
      await page.evaluate(() => { window.copied = null })
      await copy.press('Enter')
      assert.equal(await page.evaluate(() => window.copied), null)
      await page.waitForFunction(button => !button.hasAttribute('data-confirmed'), await copy.elementHandle())
      assert.ok(await copy.isEnabled())
      snippets.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (!touch && theme === 'light') compile(snippets)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    console.log(width, theme, '· Number Input, esempi, ancore, codice, stati e conferme OK')
  }
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  await page.close()
}

try {
  for (const size of [[1440, 940], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
