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
  const guide = page.locator('.button-guide')
  const layout = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await guide.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  assert.equal(await guide.locator('.button-preview, .button-settings, select, [role=combobox]').count(), 0)
  assert.equal(await guide.getByText(/Configurazione|Ripristina|Anteprima/).count(), 0)
  const examples = guide.locator('.component-example')
  assert.equal(await examples.count(), 10)
  assert.deepEqual(await examples.locator('h2').allInnerTexts(), [
    'Dimensioni', 'Varianti e dimensioni', 'Solo icona', 'Prefix and suffix', 'Rounded',
    'Loading', 'Disabled', 'Disabled variants', 'Larghezza completa', 'Varianti e stati',
  ])
  assert.equal(await examples.first().locator('h2').innerText(), 'Dimensioni')
  assert.equal(await guide.locator('.radio-group .loruni-radio input:visible').count(), 2)
  const color = el => getComputedStyle(el).backgroundColor
  const paper = await page.locator('body').evaluate(color)
  const ink = await page.locator('body').evaluate(el => getComputedStyle(el).color)
  assert.equal(await page.locator('.button-states button').count(), 24)
  assert.equal(await page.getByRole('heading', { name: 'Disponibile e Disabled' }).count(), 0)
  const matrix = page.locator('.button-states')
  const switcher = page.getByRole('radiogroup', { name: 'Fondo di varianti e stati' })
  const result = matrix.locator('output')
  const button = matrix.locator('[data-variant=primary][data-sample=default]')
  assert.ok(await switcher.isVisible())
  await switcher.evaluate(el => el.scrollIntoView({ block: 'center' }))
  const position = await page.evaluate(() => scrollY)
  const box = await button.boundingBox()
  if (touch) await button.tap()
  else await button.press('Enter')
  for (const [label, surface] of [['Chiaro', 'light'], ['Scuro', 'dark']]) {
    const option = switcher.getByRole('radio', { name: label })
    if (touch) await option.tap()
    else if (surface === 'dark') await switcher.getByRole('radio', { name: 'Chiaro' }).press('ArrowRight')
    assert.ok(await option.isChecked())
    if (surface === 'dark') assert.ok(await option.evaluate(el => document.activeElement === el))
    assert.equal(await page.evaluate(() => scrollY), position)
    assert.equal(await matrix.getAttribute('data-surface'), surface)
    assert.equal(await matrix.evaluate(color), surface === 'light' ? paper : ink)
    assert.deepEqual(await button.boundingBox(), box)
    if (surface === 'dark') {
      assert.equal(await result.evaluate(el => getComputedStyle(el).color), paper)
      assert.ok(await button.locator('.lucide-check').isVisible())
      assert.match(await result.innerText(), /\b1\b/)
    }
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
  await button.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
  await button.click()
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
  for (const example of await examples.all()) {
    const code = example.locator('pre code[data-language=tsx]')
    assert.ok(await code.isVisible())
    assert.match(await code.innerText(), /<Button\b/)
    if (['Solo icona', 'Prefix and suffix', 'Rounded', 'Loading'].includes(await example.locator('h2').innerText())) {
      const css = example.locator('pre code[data-language=css]')
      assert.ok(await css.isVisible())
      assert.match(await css.innerText(), /\.[\w-]+[^{}]*\{[^}]+\}/)
    }
    assert.equal(await example.locator('summary').innerText(), 'Mostra codice')
    await example.locator('summary').press('Enter')
    assert.ok(await code.isHidden())
  }
  assert.equal(await result.innerText(), recorded)
  assert.ok(await switcher.getByRole('radio', { name: 'Chiaro' }).isChecked())
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · esempi senza configuratore, fondi, stati e codice OK')

}

try {
  for (const size of [[1440, 900], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
