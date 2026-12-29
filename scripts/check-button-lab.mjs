// After the Studio build, pass Playwright's path and optionally the published Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4367, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4367/') + '#componenti/button'
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch,
    reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(url)
  const preview = page.locator('.button-preview')
  const button = preview.getByRole('button', { name: 'Continua' })
  const dark = preview.getByRole('radio', { name: 'Scuro' })
  const light = preview.getByRole('radio', { name: 'Chiaro' })
  const settings = () => page.locator('.button-settings select').evaluateAll(nodes => nodes.map(n => n.value))
  const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  await button.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.locator('article').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  console.log(width, 'px · altezza iniziale', await page.evaluate(() => document.documentElement.scrollHeight))
  assert.ok(await dark.isVisible() && await light.isChecked(), 'Fondo selezionabile in anteprima')
  assert.ok(await page.getByRole('heading', { name: 'Configurazione' }).isVisible())
  const initial = await settings()
  for (const [label, value] of [['Variante', 'ghost'], ['Dimensione', 'large'], ['Icona', 'only'], ['Larghezza', 'full']]) {
    await page.getByLabel(label, { exact: true }).selectOption(value)
  }
  const configured = await settings()
  const color = el => getComputedStyle(el).backgroundColor
  const paper = await preview.evaluate(color)
  const box = await button.boundingBox()
  const top = await page.evaluate(() => scrollY)
  if (touch) await button.tap()
  else await button.press('Enter')
  if (touch) await dark.tap()
  else await light.press('ArrowRight')
  assert.ok(await dark.isChecked() && await dark.evaluate(el => el === document.activeElement))
  assert.notEqual(await preview.evaluate(color), paper)
  assert.equal(await preview.locator('output').evaluate(el => getComputedStyle(el).color), paper,
    'Il contatore sul fondo scuro deve usare il testo inverso')
  assert.deepEqual(await button.boundingBox(), box)
  assert.equal(await page.evaluate(() => scrollY), top)
  assert.ok(await button.locator('.lucide-check').isVisible())
  assert.match(await preview.locator('output').innerText(), /\b1\b/)
  assert.equal(await page.locator('.button-states button').count(), 24)
  for (const surface of ['light', 'dark']) {
    const pair = page.locator('.disabled-pair[data-surface=' + surface + ']')
    assert.equal(await pair.locator('button:disabled:visible').count(), 4)
    assert.equal(await pair.locator('button:enabled:visible').count(), 4)
  }
  await page.locator('.button-sizes button').first().click()
  await page.locator('.button-states button').first().click()
  const docs = page.locator('article details')
  assert.ok(await docs.count() > 0)
  for (const item of await docs.all()) {
    assert.equal(await item.getAttribute('open'), null)
    await item.locator('summary').press('Enter')
    assert.ok(await item.evaluate(el => el.open && el.offsetHeight > el.querySelector('summary').offsetHeight))
  }
  const text = await docs.allInnerTexts()
  for (const prop of ['variant', 'size', 'fullWidth', 'iconPosition', 'disabled', 'loading', 'confirmed', 'aria-label']) {
    assert.ok(text.join(' ').includes(prop), prop)
  }
  assert.ok(await layout())
  assert.equal(page.url(), url)
  assert.deepEqual(await settings(), configured)
  assert.ok(await dark.isChecked())
  await page.getByRole('button', { name: 'Ripristina' }).click()
  assert.deepEqual(await settings(), initial)
  assert.ok(await light.isChecked())
  assert.equal(await preview.evaluate(color), paper)
  assert.match(await preview.locator('output').innerText(), /\b0\b/)
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · anteprima, fondi, confronti, documentazione e ripristino OK')
}

try {
  for (const size of [[1440, 900], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
