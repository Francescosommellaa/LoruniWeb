import { assertKeyboardField, assertPointerField } from './field-focus.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { checkDisabledText, checkGrayText, disabledReference } from './disabled-reference.mjs'
import { distinguish } from './disabled-contrast.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4875, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4875/'
const browser = await chromium.launch({ channel: 'chrome' })
const path = 'componenti/destructive-confirmation-input'
function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/confirmation-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'), '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const problems = []
  page.on('pageerror', e => problems.push(e.message))
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) problems.push(r.status()) })
  page.on('request', r => {
    if (r.method() !== 'GET' || ['fetch', 'xhr'].includes(r.resourceType())) problems.push(r.resourceType())
  })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#' + path + '"]')
  assert.equal(await link.count(), 1, 'Destructive Confirmation Input nel catalogo')
  const activate = el => touch ? el.tap() : el.click()
  const focused = el => el.evaluate(node => document.activeElement === node)
  await activate(link)
  const guide = page.locator('article.component-documentation.destructive-confirmation-input-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await guide.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    ['base', 'disabled', 'errore', 'guida'].map(id => path + '/' + id))
  const blocks = guide.locator('.component-example')
  const baseExample = blocks.first()
  const field = baseExample.getByRole('textbox', { name: 'Per confermare, scrivi il nome della ricetta «Luna-07»', exact: true })
  const action = baseExample.getByRole('button', { name: 'Elimina ricetta', exact: true })
  const output = baseExample.locator('output')
  const errorExample = blocks.nth(2)
  const wrong = errorExample.getByRole('textbox', { name: 'Per confermare, scrivi il nome della bozza «Tramonto»', exact: true })
  const message = 'Il nome della bozza deve coincidere esattamente.'
  const disabledExample = blocks.nth(1)
  const disabled = disabledExample.getByRole('textbox')
  const history = await page.evaluate(() => window.history.length)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const inputs = guide.getByRole('textbox')
    assert.equal(await inputs.count(), 3)
    for (const input of await inputs.all()) {
      assert.ok(await input.evaluate((el, theme) => {
        const label = el.labels[0]
        const box = el.getBoundingClientRect()
        return el.type === 'text' && label.htmlFor === el.id && !el.hasAttribute('aria-label') &&
          el.autocomplete === 'off' && el.autocapitalize === 'none' && el.getAttribute('autocorrect') === 'off' &&
          !el.spellcheck && !el.translate && !label.translate && el.dir === 'ltr' && el.lang === 'zxx' &&
          el.closest('.loruni-field').dataset.surface === theme && box.height === 48 &&
          [el, label].every(node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
            node.getBoundingClientRect().left >= 0 && node.getBoundingClientRect().right <= innerWidth)
      }, theme))
    }
    await activate(baseExample.locator('label'))
    assert.ok(await focused(field))
    await assertPointerField(field)
    await field.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await assertKeyboardField(field)
    assert.ok(await field.evaluate(el => parseFloat(getComputedStyle(el).outlineWidth) >= 2))
    assert.ok(await action.isDisabled())
    for (const mismatch of ['Luna', 'luna-07', ' Luna-07', 'Luna-07 ', 'Luna–07']) {
      await field.fill(mismatch)
      await field.press('Enter')
      assert.ok(await action.isDisabled())
      assert.equal(await field.inputValue(), mismatch)
      assert.equal(await output.innerText(), '')
    }
    await field.fill('Luna-07')
    assert.ok(await action.isEnabled())
    await field.press('Backspace')
    assert.ok(await action.isDisabled())
    await field.fill('Luna-07')
    if (touch) await action.tap()
    else await field.press('Enter')
    assert.equal(await output.innerText(), 'Ricetta eliminata.')
    assert.ok(await focused(field))
    assert.equal(await field.inputValue(), '')
    assert.ok(await action.isDisabled())
    await field.fill('Luna')
    assert.equal(await output.innerText(), '')
    await field.fill('')

    assert.equal(await wrong.inputValue(), 'tramonto')
    assert.equal(await wrong.getAttribute('aria-invalid'), 'true')
    assert.ok(await errorExample.getByText(message, { exact: true }).isVisible())
    assert.equal(await wrong.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).innerText), message)
    const heightBefore = await errorExample.evaluate(el => el.offsetHeight)
    await wrong.fill('Tramonto')
    assert.equal(await wrong.getAttribute('aria-invalid'), null)
    assert.equal(await wrong.getAttribute('aria-describedby'), null)
    assert.ok(!await errorExample.getByText(message, { exact: true }).isVisible())
    assert.equal(await errorExample.evaluate(el => el.offsetHeight), heightBefore)
    await wrong.fill('tramonto')
    assert.ok(await errorExample.getByText(message, { exact: true }).isVisible())
    const snapshot = el => [el.value, el.disabled, el.labels[0].innerText]
    assert.equal(await disabled.count(), 1)
    assert.deepEqual(await disabled.evaluate(snapshot), ['Al', true, 'Per confermare, scrivi «Alba»'])
    await codeToggle(blocks.first()).focus()
    await page.keyboard.press('Tab')
    assert.ok(await focused(codeToggle(disabledExample)))
    await page.keyboard.press('Tab')
    assert.ok(await focused(wrong))
    const label = disabledExample.locator('label')
    for (const target of [label, disabled]) {
      await target.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const { x, y, width, height } = await target.boundingBox()
      const center = [x + width / 2, y + height / 2]
      assert.ok(await target.evaluate((el, point) => document.elementFromPoint(...point) === el, center))
      if (touch) await page.touchscreen.tap(...center)
      else await page.mouse.click(...center)
      assert.ok(!await focused(disabled))
      assert.equal(await disabled.inputValue(), 'Al')
    }
    const lab = await disabledReference(page, theme, problems)
    const group = lab.locator('[data-field="destructive-confirmation-input"]')
    const pair = group.getByRole('textbox')
    assert.deepEqual(await pair.evaluateAll(nodes => nodes.map(el => [el.value, el.disabled, el.labels[0].innerText])),
      [['Al', false, 'Per confermare, scrivi «Alba»'], ['Al', true, 'Per confermare, scrivi «Alba»']])
    assert.ok(await pair.last().isDisabled())
    await checkDisabledText(label, group.locator('label').first(), theme)
    await distinguish(disabled, pair.first(), 'text-input')
    await pair.first().focus()
    await lab.keyboard.press('Tab')
    assert.ok(await focused(group.getByRole('button')))
    await lab.close()
    await page.emulateMedia({ forcedColors: 'active' })
    await checkGrayText(label)
    await page.emulateMedia({ forcedColors: 'none' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const source = await block.locator('pre code').innerText()
      assert.match(source, /<DestructiveConfirmationInput\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), source)
      sources.push(source)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await field.fill('Luna-07')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await field.evaluate(el => el.getAnimations().length), 0)
  await setTheme(page, 'light')
  assert.equal(await field.inputValue(), 'Luna-07')
  await field.press('Enter')
  assert.equal(await output.innerText(), 'Ricetta eliminata.')
  assert.equal(page.url(), base + '#' + path)
  assert.equal(await page.evaluate(() => window.history.length), history)
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(problems, [])
  await page.close()
  console.log(width, 'px · due temi, grafia, ref, errore, Disabled, movimento ridotto e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 640]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
