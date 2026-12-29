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
  assert.equal(await page.getByRole('heading', { name: 'Disponibile e Disabled' }).count(), 0)
  const matrix = page.locator('.button-states')
  const switcher = page.getByRole('radiogroup', { name: 'Fondo di varianti e stati' })
  const result = page.locator('.button-result')
  assert.ok(await switcher.isVisible())
  await switcher.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const position = await page.evaluate(() => scrollY)
  for (const [label, surface] of [['Chiaro', 'light'], ['Scuro', 'dark']]) {
    const option = switcher.getByRole('radio', { name: label })
    if (touch) await option.tap()
    else if (surface === 'dark') await switcher.getByRole('radio', { name: 'Chiaro' }).press('ArrowRight')
    assert.ok(await option.isChecked())
    if (surface === 'dark') assert.ok(await option.evaluate(el => document.activeElement === el))
    assert.equal(await page.evaluate(() => scrollY), position)
    assert.equal(await matrix.getAttribute('data-surface'), surface)
    assert.equal(await matrix.evaluate(color), surface === 'light' ? paper : await preview.evaluate(color))
    assert.ok(await dark.isChecked())
    assert.equal(await matrix.locator('button:visible').count(), 24)
    assert.equal(await matrix.locator('button:disabled:visible').count(), 4)
    assert.equal(await matrix.locator('button[data-sample=default]:enabled:visible').count(), 4)
    for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
      const row = matrix.locator('button[data-variant=' + variant + ']')
      assert.deepEqual(await row.evaluateAll(nodes => nodes.map(n => n.dataset.sample)),
        ['default', 'hover', 'active', 'focus', 'disabled', 'loading'])
      assert.ok(await row.evaluateAll(nodes => nodes.every(n => n.offsetWidth <= n.parentElement.clientWidth)))
      const disabled = row.and(page.locator(':disabled'))
      assert.equal(await disabled.getAttribute('data-sample'), 'disabled')
      const before = await result.innerText()
      await disabled.evaluate(el => el.click())
      assert.equal(await result.innerText(), before)
    }
    assert.ok(await layout())
  }
  await page.locator('.button-sizes button').first().click()
  await page.locator('.button-states button').first().click()
  const recorded = await result.innerText()
  assert.match(recorded, /Primary · Default/)
  await switcher.getByRole('radio', { name: 'Chiaro' }).check()
  assert.equal(await matrix.evaluate(color), paper)
  assert.equal(await result.innerText(), recorded)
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
