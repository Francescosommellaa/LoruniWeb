import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { paint, ratio } from './disabled-contrast.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { disabledReference, checkDisabledText, checkGrayText } from './disabled-reference.mjs'
import { setTheme } from './studio-theme.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4718, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4718/'
const browser = await chromium.launch({ channel: 'chrome' })
const examples = ['Singola', 'Multipla', 'Opzione', 'Gruppo']
const values = group => group.locator('input:checked').evaluateAll(nodes => nodes.map(n => n.value))

async function check(width, height, theme) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/choicebox"]')
  assert.equal(await link.count(), 1, 'Choicebox nel catalogo')
  await setTheme(page, theme)
  if (touch) await link.tap()
  else await link.press('Enter')
  const guide = page.locator('article.component-documentation.choicebox-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await guide.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    ['singola', 'multipla', 'opzione', 'gruppo', 'guida'].map(id => 'componenti/choicebox/' + id))
  const blocks = guide.locator('.component-example')
  const group = i => blocks.nth(i).locator('fieldset')
  const single = group(0)
  const multi = group(1)
  const option = group(2)
  const locked = group(3)
  assert.deepEqual(await option.locator('input').evaluateAll(nodes => nodes.map(n => n.value)), ['spezie'])
  assert.deepEqual(await locked.locator('input').evaluateAll(nodes => nodes.map(n => n.value)), ['fresco', 'intenso'])
  for (const i of [2, 3]) {
    assert.equal(await blocks.nth(i).locator('input:enabled').count(), 0)
    assert.equal(await blocks.nth(i).locator('input:disabled').count(), i - 1)
  }
  assert.equal(await single.getByRole('radio').count(), 2)
  assert.equal(await multi.getByRole('checkbox').count(), 3)
  assert.ok(await guide.evaluate((el, theme) => document.documentElement.scrollWidth <= innerWidth &&
    [...el.querySelectorAll('fieldset')].every(g => g.dataset.surface === theme && g.querySelector('legend').innerText &&
      g.scrollWidth <= g.clientWidth && [...g.querySelectorAll('input')].every(input => {
        const card = input.closest('.loruni-field')
        const hint = document.getElementById(input.getAttribute('aria-describedby'))
        return card.offsetHeight >= 48 && card.scrollWidth <= card.clientWidth && hint.innerText &&
          [input, input.labels[0], hint].every(e => e.checkVisibility({ opacityProperty: true }) && e.offsetWidth > 0)
      })), theme))
  const textParts = '.field-label, .field-hint'
  const card = (group, index) => group.locator('.elastic-choice').nth(index)
  async function checkText(active, muted) {
    for (const text of await active.locator('legend, ' + textParts).all()) {
      const { ink, fill } = await paint(text)
      assert.ok(ratio(ink, fill) >= 4.5, theme + ' · contrasto ' + await text.innerText())
    }
    const legend = muted.locator('legend')
    if (await muted.isDisabled()) await checkDisabledText(legend, active.locator('legend'), theme)
    else {
      const { ink, fill } = await paint(legend)
      assert.ok(ratio(ink, fill) >= 4.5)
      assert.deepEqual(ink, (await paint(active.locator('legend'))).ink)
    }
    for (const tile of await muted.locator('.elastic-choice').all()) {
      const input = tile.locator('input')
      const twin = active.locator('.elastic-choice').filter({ has: active.page().locator('input[value="' + await input.inputValue() + '"]') })
      for (const part of ['.field-label', '.field-hint']) {
        const label = tile.locator(part)
        assert.equal(await label.innerText(), await twin.locator(part).innerText())
        if (await input.isDisabled()) await checkDisabledText(label, twin.locator(part), theme)
        else assert.deepEqual(await paint(label), await paint(twin.locator(part)))
      }
    }
  }
  await checkText(multi, option)
  await checkText(single, locked)

  const lab = await disabledReference(page, theme, errors)
  const partial = lab.locator('.loruni-choicebox').first()
  const editable = lab.locator('.loruni-choicebox').last()
  assert.equal(await partial.locator('input:disabled').count(), 1)
  for (const field of [partial, editable]) {
    assert.ok(await field.evaluate((el, theme) => el.dataset.surface === theme && el.querySelector('legend').innerText &&
      el.scrollWidth <= el.clientWidth && [...el.querySelectorAll('input')].every(input => {
        const card = input.closest('.loruni-field')
        const hint = document.getElementById(input.getAttribute('aria-describedby'))
        return card.offsetHeight >= 48 && card.scrollWidth <= card.clientWidth && hint.innerText &&
          [input, input.labels[0], hint].every(e => e.checkVisibility({ opacityProperty: true }) && e.offsetWidth > 0)
      }), theme))
  }
  assert.deepEqual(await values(partial), await values(multi))
  assert.deepEqual(await values(editable), await values(single))
  await checkText(multi, partial)
  await checkText(single, editable)
  await page.bringToFront()

  // Hit-test actual coordinates. The label can cover text outside its own box.
  async function activate(card, edge = false) {
    await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const rect = await (edge ? card : card.locator('.field-hint')).boundingBox()
    const x = rect.x + (edge ? 9 : rect.width / 2)
    const y = rect.y + (edge ? rect.height - 9 : rect.height / 2)
    if (touch) await card.page().touchscreen.tap(x, y)
    else await card.page().mouse.click(x, y)
  }
  assert.deepEqual(await values(single), ['fresco'])
  await activate(card(single, 1))
  assert.deepEqual(await values(single), ['intenso'])
  await activate(card(single, 1), true)
  assert.deepEqual(await values(single), ['intenso'])
  await single.locator('input:checked').press('ArrowLeft')
  assert.deepEqual(await values(single), ['fresco'])
  assert.ok(await single.locator('input:checked').evaluate(el => el.matches(':focus-visible') &&
    parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  assert.deepEqual(await values(multi), ['agrumi'])
  await activate(card(multi, 1), true)
  assert.deepEqual(await values(multi), ['agrumi', 'erbe'])
  await card(multi, 1).locator('input').press('Space')
  assert.deepEqual(await values(multi), ['agrumi'])
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  assert.deepEqual(await values(multi), ['agrumi', 'spezie'])
  assert.deepEqual(await values(single), ['fresco'])
  await activate(card(option, 0))
  assert.deepEqual(await values(option), [])
  assert.equal(await option.locator('input:disabled').count(), 1)
  assert.ok(await locked.evaluate(el => {
    const form = document.createElement('form')
    form.append(el.cloneNode(true))
    return el.matches(':disabled') && [...new FormData(form)].length === 0
  }))
  await activate(card(locked, 1), true)
  assert.deepEqual(await values(locked), ['fresco'])
  assert.equal(await locked.locator('input:disabled').count(), 2)

  const target = card(multi, 1)
  const toggle = target.locator('input')
  await toggle.press('Space')
  assert.ok(await target.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.animationName === 'elastic-bounce')))
  await toggle.press('Space')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const still = () => target.evaluate(el => el.getAnimations({ subtree: true }).length === 0 &&
    getComputedStyle(el.querySelector('.elastic-indicator')).scale === '1')
  assert.ok(await still())
  await activate(target)
  assert.ok(await still())
  assert.ok(await target.locator('svg').first().evaluate(el => getComputedStyle(el).opacity === '1'))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.ok(await still())
  for (const [i, file] of examples.entries()) {
    const block = blocks.nth(i)
    const button = codeToggle(block)
    await expectCode(button, false)
    await button.press('Enter')
    await expectCode(button, true)
    const source = readFileSync('studio/choicebox/' + file + '.tsx', 'utf8')
      .replaceAll('\r\n', '\n').replaceAll('../../src/components/', './components/').trim()
    assert.equal(await block.locator('pre code').innerText(), source)
    await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
    assert.equal(await page.evaluate(() => window.copied), source)
    await button.press('Space')
    await expectCode(button, false)
  }
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.equal(new URL(page.url()).hash, '#componenti/choicebox')
  await page.emulateMedia({ forcedColors: 'active' })
  await checkGrayText(option.locator(textParts))
  await checkGrayText(locked.locator('legend, ' + textParts))

  await page.emulateMedia({ forcedColors: 'none' })
  await lab.bringToFront()
  await activate(card(partial, 2))
  assert.deepEqual(await values(partial), ['agrumi'])
  await activate(card(partial, 1))
  assert.deepEqual(await values(partial), ['agrumi', 'erbe'])
  await activate(card(editable, 1), true)
  assert.deepEqual(await values(editable), ['fresco'])
  const edit = lab.getByRole('checkbox', { name: 'Modifica il profilo' })
  await edit.press('Space')
  await activate(card(editable, 1))
  await edit.press('Space')
  assert.deepEqual(await values(editable), ['intenso'])
  assert.equal(await editable.locator('input:disabled').count(), 2)
  await lab.close()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, '· Choicebox, selezioni, accessibilità, interruzione e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server?.close()
}
