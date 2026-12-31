import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4662, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'senza-piede', 'senza-titolo', 'gruppi', 'disabled', 'errore', 'avviso']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/fieldset-' + randomUUID() + '.tsx'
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
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto('http://127.0.0.1:4662/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/fieldset"]')
  assert.equal(await link.count(), 1, 'Fieldset nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.fieldset-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/fieldset/' + id))
const group = index => blocks.nth(index).locator('fieldset')
  const base = group(0)
  const disabled = group(4)
  const activate = el => touch ? el.tap() : el.press('Space')
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await blocks.first().getByRole('group', { name: 'Carta dei cocktail', exact: true }).count(), 1)
    assert.ok(await base.locator('legend').isVisible())
    assert.equal(await disabled.locator('input:disabled, button:disabled').count(), 3)
    assert.deepEqual(await disabled.locator('input').evaluateAll(nodes => nodes.map(n => n.checked)), [true, false])
    assert.ok(await disabled.evaluate(el => {
      const form = document.createElement('form')
      form.append(el.cloneNode(true))
      return [...new FormData(form)].length === 0 && el.matches(':disabled')
    }))
    const label = disabled.locator('label').last()
    await label.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const { x, y } = await label.evaluate(async el => {
      await Promise.all(el.closest('article').getAnimations().map(a => a.finished))
      const box = el.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      if (!el.contains(document.elementFromPoint(x, y))) throw Error('Etichetta coperta')
      return { x, y }
    })
    if (touch) await page.touchscreen.tap(x, y)
    else await page.mouse.click(x, y)
    assert.equal(await disabled.locator('input').last().isChecked(), false)
    const choice = base.locator('input').last()
    await activate(choice)
    assert.ok(await choice.isChecked())
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await base.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
    await activate(base.getByRole('button', { name: 'Salva' }))
    const saved = base.locator('.fieldset-actions button[data-confirmed] .lucide-check')
    assert.ok(await saved.evaluate(el => el.checkVisibility({ opacityProperty: true }) &&
      el.getBoundingClientRect().width > 0 && getComputedStyle(el).stroke !== 'none'))
    assert.equal(await base.locator('.fieldset-note').count(), 0)
    await activate(choice)
    assert.equal(await choice.isChecked(), false)
    assert.equal(await base.getByText('Modifiche salvate.').count(), 0)
    assert.equal(await saved.count(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await group(1).locator('.fieldset-footer').count(), 0)
    assert.equal(await group(2).locator('legend').count(), 0)
    assert.equal(await blocks.nth(2).getByRole('group', { name: 'Filtri della carta' }).count(), 1)
    assert.equal(await group(3).count(), 2)
    const second = group(3).last().locator('input').first()
    const before = await second.isChecked()
    await activate(group(3).first().locator('input').first())
    assert.equal(await second.isChecked(), before)
    const invalid = group(5)
    assert.equal(await invalid.getAttribute('aria-invalid'), 'true')
    assert.ok(await invalid.getByText('Scegli almeno un aroma.').isVisible())
    assert.ok(await invalid.evaluate(el => el.getAttribute('aria-describedby').split(' ')
      .some(id => document.getElementById(id)?.textContent.includes('Scegli almeno un aroma.'))))
    await activate(invalid.locator('input').first())
    assert.equal(await invalid.getAttribute('aria-invalid'), null)
    assert.equal(await invalid.getByText('Scegli almeno un aroma.').count(), 0)
    await activate(invalid.locator('input').first())
    assert.equal(await invalid.getAttribute('aria-invalid'), 'true')
    const warning = group(6)
    assert.ok(await warning.locator('[data-tone="warning"]').isVisible())
    await activate(warning.getByRole('button', { name: 'Ripristina' }))
    assert.equal(await warning.locator('[data-tone="warning"]').count(), 0)
    await activate(warning.getByRole('button', { name: 'Annulla' }))
    assert.ok(await warning.locator('[data-tone="warning"]').isVisible())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll('fieldset')].every(el => el.scrollWidth <= el.clientWidth &&
        el.checkVisibility({ opacityProperty: true }) && el.getBoundingClientRect().width > 0)))
    assert.equal(new URL(page.url()).hash, '#componenti/fieldset')
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Fieldset\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
  }
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Fieldset, 7 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
