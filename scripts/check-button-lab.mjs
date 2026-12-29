import { codePanel, codeToggle, expectCode } from './studio-code-panel.mjs'
import { buttonReference } from './button-reference.mjs'
import { setTheme } from './studio-theme.mjs'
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
  assert.equal(await examples.count(), 8)
  assert.deepEqual(await examples.locator('h2').allInnerTexts(), [
    'Dimensioni', 'Varianti', 'Solo icona', 'Prefisso e suffisso', 'Angoli arrotondati',
    'Disabilitato', 'Caricamento', 'Larghezza completa',
  ])
  assert.equal(await examples.first().locator('h2').innerText(), 'Dimensioni')
  assert.equal(await guide.locator('.radio-group .loruni-radio input:visible').count(), 0)
  const color = el => getComputedStyle(el).backgroundColor
  const paper = await page.locator('body').evaluate(color)
  const ink = await page.locator('body').evaluate(el => getComputedStyle(el).color)
  assert.equal(await page.locator('.button-states').count(), 0)
  assert.equal(await page.getByRole('heading', { name: 'Disponibile e Disabled' }).count(), 0)
  const matrix = page.locator('.button-variants')
  const switcher = page.locator('header').getByRole('radio', { name: 'Scuro', exact: true })
  const result = matrix.locator('output')
  const button = matrix.locator('[data-example=available] [data-variant=primary]')
  assert.ok(await switcher.isVisible())
  await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.waitForFunction(() => document.querySelector('header').getBoundingClientRect().top < -1)
  await page.evaluate(() => scrollBy(0, -8))
  await page.waitForFunction(() => document.querySelector('header').getBoundingClientRect().top === 0)
  const position = await page.evaluate(() => scrollY)
  const box = await button.boundingBox()
  if (touch) await button.tap()
  else await button.press('Enter')
  for (const surface of ['light', 'dark']) {
    if (surface === 'dark') {
      if (touch) await switcher.tap()
      else await switcher.press('Space')
      await page.waitForFunction(() => document.documentElement.dataset.surface === 'dark')
      assert.ok(await switcher.evaluate(el => document.activeElement === el))
    }
    assert.equal(await switcher.isChecked(), surface === 'dark')
    assert.equal(await page.evaluate(() => scrollY), position)
    assert.equal(await matrix.getAttribute('data-surface'), surface)
    assert.equal(await matrix.evaluate(color), surface === 'light' ? paper : ink)
    assert.deepEqual(await button.boundingBox(), box)
    if (surface === 'dark') {
      assert.equal(await result.evaluate(el => getComputedStyle(el).color), paper)
      assert.ok(await button.locator('.lucide-check').isVisible())
      assert.match(await result.innerText(), /\b1\b/)
    }
    assert.equal(await matrix.locator('button:visible').count(), 4)
    assert.equal(await matrix.locator('button:disabled').count(), 0)
    assert.equal(await page.locator('.button-disabled button:disabled:visible').count(), 4)
    assert.equal(await matrix.locator('[data-example=available] button:enabled:visible').count(), 4)
    for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
      const row = matrix.locator('button[data-variant=' + variant + ']')
      assert.deepEqual(await row.evaluateAll(nodes => nodes.map(n => n.dataset.size)), ['medium'])
      assert.ok(await row.evaluateAll(nodes => nodes.every(n => n.offsetWidth <= n.parentElement.clientWidth)))
      const disabled = page.locator('.button-disabled [data-example=disabled] [data-variant=' + variant + ']')
      assert.equal(await disabled.getAttribute('data-size'), 'medium')
      assert.ok(await disabled.isDisabled())
      const before = await result.innerText()
      assert.equal(await disabled.evaluate(el => {
        let clicked = false
        el.addEventListener('click', () => { clicked = true }, { once: true })
        el.click()
        return clicked
      }), false)
      assert.equal(await result.innerText(), before)
    }
    assert.ok(await layout())
    for (const kind of ['text', 'icon']) {
      const group = page.locator('.button-loading-' + kind + ' [data-variant=primary][aria-busy=true]')
      assert.deepEqual(await group.evaluateAll(items => items.map(b => b.dataset.size)), ['small', 'medium', 'large'])
      assert.equal(await group.locator('.button-shaker:visible').count(), 3)
    }
    const reference = await buttonReference(page, surface)
    assert.equal(await reference.locator('.loading-variants .button-shaker:visible').count(), 4)
    assert.equal(await reference.locator('section button:visible').count(), 28)
    for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
      const sizes = reference.locator('.variant-sizes button[data-variant=' + variant + ']:visible')
      assert.deepEqual(await sizes.evaluateAll(nodes => nodes.map(n => n.dataset.size)), ['small', 'medium', 'large'])
      assert.ok(await sizes.evaluateAll(nodes => nodes.every(n => n.offsetWidth <= n.parentElement.clientWidth)))
      const row = reference.locator('section button[data-variant=' + variant + ']')
      assert.deepEqual(await row.evaluateAll(nodes => nodes.map(n => n.dataset.sample)),
        ['default', 'hover', 'active', 'focus', 'disabled', 'loading', 'confirmed'])
      assert.ok(await row.evaluateAll(nodes => nodes.every(n => n.offsetWidth <= n.parentElement.clientWidth)))
      assert.equal(await row.locator('.lucide-check').count(), 1)
    }
    await reference.close()
  }
  await page.locator('.button-sizes button').first().click()
  await button.locator('.lucide-check').waitFor({ state: 'detached', timeout: 1600 })
  await button.click()
  const recorded = await result.innerText()
  assert.match(recorded, /Principale · Prove registrate/)
  await setTheme(page, 'light')
  assert.equal(await matrix.evaluate(color), paper)
  assert.equal(await result.innerText(), recorded)
  const docs = guide.locator(codePanel)
  assert.equal(await docs.count(), 8)
  for (const item of await docs.all()) {
    const toggle = codeToggle(item)
    await expectCode(toggle, false)
    const closed = await item.evaluate(el => el.offsetHeight)
    await toggle.press('Enter')
    await expectCode(toggle, true)
    assert.ok(await item.evaluate(el => el.offsetHeight) > closed)
  }
  const text = await docs.allInnerTexts()
  for (const prop of ['variant', 'size', 'fullWidth', 'iconPosition', 'prefixIcon', 'suffixIcon', 'rounded', 'showLabelWhileLoading', 'disabled', 'loading', 'confirmed', 'aria-label']) {
    assert.ok(text.join(' ').includes(prop), prop)
  }
  assert.ok(await layout())
  assert.equal(page.url(), url)
  for (const example of await examples.all()) {
    const code = example.locator('pre code[data-language=tsx]')
    assert.ok(await code.isVisible())
    assert.match(await code.innerText(), /<Button\b/)
    assert.equal(await example.locator('pre code[data-language=css]').count(), 0)
    assert.match(await code.innerText(), /import \{ Button \} from '\.\/components\/Button'/)
    assert.doesNotMatch(await code.innerText(), /className=|style=|\.css\b/)
    const toggle = codeToggle(example)
    assert.equal(await toggle.innerText(), 'Mostra codice')
    await toggle.press('Enter')
    await expectCode(toggle, false)
    assert.ok(await code.isHidden())
  }
  assert.equal(await result.innerText(), recorded)
  assert.ok(!await switcher.isChecked())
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
