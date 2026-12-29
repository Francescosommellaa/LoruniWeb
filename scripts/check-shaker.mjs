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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4576, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'dimensioni', 'colore', 'pulsante']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/shaker-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4576/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/shaker"]')
  assert.equal(await link.count(), 1, 'Shaker nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.shaker-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/shaker/' + id))
  const glyphs = blocks.locator('svg.loruni-shaker')
  const action = blocks.last().getByRole('button', { name: 'Aggiorna carta', exact: true })
  const status = blocks.last().getByRole('status')
  const widths = nodes => nodes.map(n => parseFloat(getComputedStyle(n).width))
  const running = nodes => nodes.every(n => n.getAnimations().some(a => a.playState === 'running'))
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await glyphs.count(), 7)
    assert.equal(await blocks.first().getByRole('status').textContent(), 'Caricamento')
    assert.deepEqual(await glyphs.evaluateAll(widths), [20, 16, 20, 24, 32, 20, 20])
    assert.ok(await glyphs.evaluateAll(nodes => nodes.every(n =>
      n.getAttribute('aria-hidden') === 'true' && n.checkVisibility({ opacityProperty: true }) &&
      n.getBoundingClientRect().height > 0 && n.querySelectorAll('path').length === 3 &&
      getComputedStyle(n).stroke === getComputedStyle(n.parentElement).color)))
    const colors = await blocks.nth(2).locator('svg.loruni-shaker').evaluateAll(nodes =>
      nodes.map(n => getComputedStyle(n).stroke))
    assert.equal(new Set(colors).size, 2)
    assert.ok(await glyphs.evaluateAll(running))
    await action.scrollIntoViewIfNeeded()
    const before = await action.boundingBox()
    if (touch) await action.tap()
    else await action.press('Enter')
    const shaker = action.locator('svg.button-shaker.loruni-shaker')
    await shaker.waitFor()
    assert.equal(await action.getAttribute('aria-disabled'), 'true')
    assert.equal(await action.getAttribute('aria-busy'), 'true')
    await page.keyboard.press('Space')
    assert.ok(await action.evaluate(el => el === document.activeElement))
    assert.equal((await action.boundingBox()).width, before.width)
    assert.ok(await shaker.evaluate(async el => {
      const poses = new Set()
      for (let i = 0; i < 10; i++) {
        await new Promise(resolve => setTimeout(resolve, 40))
        poses.add(getComputedStyle(el).transform)
      }
      return poses.size > 4
    }))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await glyphs.count(), 8)
    assert.ok(await glyphs.evaluateAll(nodes => nodes.every(n =>
      !n.getAnimations().length && n.checkVisibility({ opacityProperty: true }))))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.ok(await glyphs.evaluateAll(running))
    await shaker.waitFor({ state: 'detached' })
    assert.equal(await status.textContent(), 'Carta aggiornata')
    assert.ok(await action.isEnabled())
    assert.ok(await action.evaluate(el => el === document.activeElement))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<(Shaker|Button)\b/)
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
  console.log(width, 'px · Shaker, 4 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
