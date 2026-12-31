import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { writeFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4384, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4384/') + '#componenti/button'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(modules) {
  const files = []
  try {
    for (const code of modules) {
      const file = 'src/example-' + randomUUID() + '.tsx'
      writeFileSync(file, code, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  // Check exact writes and denial without touching the user's clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText(text) {
      if (window.deny) return Promise.reject(new Error('denied'))
      window.written = text
      return Promise.resolve()
    } } })
  })
  await page.goto(url)
  const guide = page.locator('.button-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await guide.locator('nav a[href^="#componenti/button/"]').count(), 0)
  const links = page.locator('dialog[open] a[href^="#componenti/button/"]')
  const examples = guide.locator('.component-example')
  const modules = []
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Control+k')
    await links.first().waitFor()
    assert.equal(await links.count(), 9)
    const item = links.nth(i)
    const href = await item.getAttribute('href')
    const heading = page.locator('h2[id="' + href.slice(1) + '"]')
    await item.press('Enter')
    await page.waitForURL(url.split('#')[0] + href)
    await heading.and(page.locator(':focus')).waitFor()
    assert.ok(await heading.evaluate(h => h.getBoundingClientRect().top >= 0 && h.getBoundingClientRect().bottom < innerHeight))
  }
  for (const id of ['loading', 'disabled', 'larghezza']) {
    await page.goBack()
    await page.waitForURL(url + '/' + id)
    await guide.locator('h2[id="componenti/button/' + id + '"]:focus').waitFor()
  }
  await page.reload()
  await guide.locator('h2:focus').waitFor()
  assert.equal(await guide.locator('h2:focus').innerText(), 'Larghezza completa')
  await page.goto(url + '/stati')
  await page.locator('h2[id="componenti/button/varianti"]:focus').waitFor()
  await page.reload()
  await page.locator('h2[id="componenti/button/varianti"]:focus').waitFor()
  for (const label of ['Chiaro', 'Scuro']) {
    await setTheme(page, label)
    for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
      const button = guide.locator('.button-types [data-variant=' + variant + '][data-size=medium]')
      await button.scrollIntoViewIfNeeded()
      assert.equal(await button.locator('.button-glyph, svg').count(), 0)
      const box = await button.boundingBox()
      if (touch) await button.tap()
      else await button.press('Enter')
      assert.ok(await button.locator('.lucide-check').isVisible())
      assert.equal(await button.getAttribute('aria-disabled'), 'true')
      const count = await guide.locator('.button-variants output').innerText()
      await button.evaluate(el => el.click())
      assert.equal(await guide.locator('.button-variants output').innerText(), count)
      assert.deepEqual(await button.boundingBox(), box)
      await button.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
      assert.ok(await button.isEnabled())
      assert.equal(await button.locator('.button-glyph, svg').count(), 0)
      if (!touch) assert.ok(await button.evaluate(el => el === document.activeElement))
    }
  }
  for (const variant of ['Principale', 'Secondario', 'Con bordo', 'Senza sfondo']) {
    const button = guide.locator('.button-types').getByRole('button', { name: 'Continua · ' + variant, exact: true })
    assert.ok(await button.isVisible())
    assert.equal(await button.innerText(), 'Continua')
    assert.equal(await guide.locator('.button-types').getByText(variant, { exact: true }).count(), 0)
  }
  for (const example of await examples.all()) {
    const toggle = codeToggle(example)
    await expectCode(toggle, false)
    await toggle.click()
    await expectCode(toggle, true)
    const code = await example.locator('pre code').innerText()
    assert.match(code, /export (default )?function /)
    await page.evaluate(() => { window.written = null })
    const copy = example.locator('.studio-code button')
    await copy.click()
    await copy.locator('.lucide-check').waitFor()
    assert.equal(await page.evaluate(() => window.written), code)
    modules.push(code)
  }
  assert.equal(modules.length, 8)
  assert.match(modules[1], /confirmed=/)
  assert.doesNotMatch(modules[1], /[Ii]con|ArrowRight|lucide/)
  assert.doesNotMatch(modules[1], /size|small|medium|large/i)
  for (const variant of ['primary', 'secondary', 'outline', 'ghost']) assert.ok(modules[1].includes(variant))
  assert.doesNotMatch(modules[0] + modules[1], /disabled/)
  assert.equal(modules[3].match(/prefixIcon=/g).length, 3)
  assert.equal(modules[3].match(/suffixIcon=/g).length, 3)
  assert.match(modules[6], /disabled/)
  assert.doesNotMatch(modules[6], /sizes|size=|[Ii]con|ArrowRight|lucide/)
  assert.equal(modules[7].match(/variant="primary"/g).length, 2)
  assert.equal(modules[7].match(/size=\{size\}/g).length, 2)
  assert.doesNotMatch(modules[7], /onClick|Caricamento/)
  assert.match(modules[7], /iconPosition="only"/)
  assert.doesNotMatch(modules.join(' '), /Scambia/)
  if (!touch) compile(modules)
  await page.evaluate(() => { window.deny = true })
  const copy = examples.first().locator('.studio-code button')
  await copy.click()
  await examples.first().getByText(/copia manualmente/i).waitFor()
  assert.equal(await copy.locator('.lucide-check').count(), 0)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'PASS · ancore, cronologia, Confirmed, varianti, copia e rifiuto')
}

try {
  for (const width of [1440, 390, 320]) await check(width)
} finally {
  await browser.close()
  await server?.close()
}
