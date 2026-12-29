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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4613, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'multipli', 'lista', 'suggerimenti', 'sola-lettura', 'permanenti', 'si-no']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/filtri-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4613/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/filtri"]')
  assert.equal(await link.count(), 1, 'Filtri nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.filtri-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/filtri/' + id))
  const [base, , list, suggested, fixed, permanent, binary] = await blocks.all()
  const button = (block, name) => block.getByRole('button', { name, exact: true })
  const add = block => button(block, 'Aggiungi filtro')
  const popup = page.locator('.filter-menu:popover-open')
  const field = popup.getByRole('combobox')
  const option = name => popup.getByRole('option', { name, exact: true })
  const focused = el => el.evaluate(node => node === document.activeElement)
  const activate = el => touch ? el.tap() : el.click()
  const settle = () => popup.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  async function open(control) {
    await activate(control)
    await field.waitFor()
    await settle()
    assert.ok(await focused(field))
    const rect = await popup.boundingBox()
    assert.ok(rect.x >= 0 && rect.x + rect.width <= width && rect.y >= 0 && rect.y + rect.height <= height)
  }
  async function choose(block, name, value) {
    await open(add(block))
    await activate(option(name))
    if (value) await activate(option(value))
    assert.equal(await popup.count(), 0)
  }
  const names = () => list.getByRole('listitem').locator('strong').allTextContents()
  const before = await page.evaluate(() => [location.href, history.length])
  const local = url => new URL(url).origin === 'http://127.0.0.1:4613'
  assert.ok(local('blob:http://127.0.0.1:4613/cursor'))
  assert.ok(!local('blob:https://example.org/cursor') && !local('http://127.0.0.1:4614/'))
  page.on('request', r => { if (!local(r.url())) errors.push(r.url()) })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const trigger = add(base)
    await trigger.press('Enter')
    await field.waitFor()
    await field.fill('<prova>')
    await popup.getByText('Nessun risultato.').waitFor()
    await field.press('Enter')
    assert.equal(await popup.getByRole('option').count(), 0)
    await field.fill('GÚS')
    assert.equal(await popup.getByRole('option').count(), 1)
    await field.press('ArrowDown')
    await field.press('Enter')
    await option('Agrumato').waitFor()
    await field.press('Escape')
    await option('Gusto').waitFor()
    await field.press('Escape')
    assert.ok(await focused(trigger))
    await trigger.press('Space')
    await field.press('ArrowDown')
    await field.press('Enter')
    await field.fill('agru')
    await field.press('ArrowDown')
    await field.press('Enter')
    const chip = button(base, 'Gusto · Agrumato')
    assert.ok(await chip.isVisible() && await focused(trigger))
    await open(chip)
    assert.equal(await option('Agrumato').getAttribute('aria-selected'), 'true')
    await activate(option('Erbaceo'))
    assert.ok(await focused(button(base, 'Gusto · Erbaceo')))
    await activate(button(base, 'Rimuovi Gusto · Erbaceo'))
    assert.ok(await focused(trigger))
    await open(trigger)
    await field.press('Tab')
    assert.equal(await popup.count(), 0)
    await open(trigger)
    await activate(base.locator('h2'))
    assert.equal(await popup.count(), 0)

    assert.deepEqual(await names(), ['Luna', 'Bosco', 'Alba'])
    await choose(list, 'Gusto', 'Agrumato')
    assert.deepEqual(await names(), ['Luna', 'Alba'])
    await choose(list, 'Senza alcol')
    assert.deepEqual(await names(), ['Alba'])
    await open(button(list, 'Gusto · Agrumato'))
    await activate(option('Erbaceo'))
    assert.deepEqual(await names(), [])
    assert.ok(await list.locator('output').filter({ hasText: /Nessun cocktail/ }).isVisible())
    await activate(button(list, 'Azzera filtri'))
    assert.deepEqual(await names(), ['Luna', 'Bosco', 'Alba'])

    const suggestion = button(suggested, 'Applica Gusto · Agrumato')
    assert.equal(await button(suggested, 'Rimuovi Gusto · Agrumato').count(), 0)
    await activate(suggestion)
    assert.equal(await suggestion.count(), 0)
    await activate(button(suggested, 'Rimuovi Gusto · Agrumato'))
    assert.ok(await suggestion.isVisible())
    assert.ok(await fixed.getByText('Carta · Estate', { exact: true }).isVisible())
    assert.equal(await fixed.getByRole('button', { name: /Carta/ }).count(), 0)
    await open(add(fixed))
    assert.equal(await option('Carta').count(), 0)
    await field.press('Escape')
    const always = button(permanent, 'Formato · Corto')
    await open(always)
    assert.equal(await option('Tutti').count(), 0)
    await activate(option('Lungo'))
    await open(button(permanent, 'Formato · Lungo'))
    await activate(option('Corto'))
    await open(button(permanent, 'Gusto · Tutti'))
    await activate(option('Erbaceo'))
    assert.equal(await permanent.getByRole('button', { name: /^Rimuovi/ }).count(), 0)
    await open(button(permanent, 'Gusto · Erbaceo'))
    await activate(option('Tutti'))
    await choose(binary, 'Senza alcol')
    const flag = button(binary, 'Senza alcol')
    assert.equal(await flag.getAttribute('aria-pressed'), 'true')
    await activate(flag)
    assert.equal(await flag.count(), 0)
    await choose(binary, 'Senza alcol')
    await choose(binary, 'Senza alcol')
    assert.equal(await flag.count(), 0)
    assert.deepEqual(await page.evaluate(() => [location.href, history.length]), before)

    // Sample the real fold in both directions, then interrupt a new opening.
    const transition = await trigger.evaluate(async el => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const panel = document.getElementById(el.getAttribute('aria-controls'))
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      el.click()
      await frame()
      const a = panel.getAnimations().find(a => a.transitionProperty === 'transform')
      a.pause()
      a.currentTime = 135
      const ratio = panel.getBoundingClientRect().height / panel.offsetHeight
      panel.hidePopover()
      await frame()
      const closing = panel.getAnimations().some(a => a.transitionProperty === 'transform')
      const inert = panel.inert
      el.click()
      await frame()
      return { ratio, closing, inert }
    })
    assert.ok(transition.ratio > .1 && transition.ratio < .95 && transition.closing && transition.inert)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await popup.evaluate(el => getComputedStyle(el).transform), 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await popup.evaluate(el => el.getAnimations().length), 0)
    await field.press('Escape')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Filters\b/)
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
  console.log(width, 'px · Filtri, 7 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
