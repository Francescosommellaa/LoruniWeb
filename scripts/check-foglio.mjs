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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4537, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['dettaglio', 'filtri', 'nota']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/foglio-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4537/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/foglio"]')
  assert.equal(await link.count(), 1, 'Foglio nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.foglio-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/foglio/' + id))
  const panel = page.locator('dialog.loruni-foglio[open]')
  const settle = locator => locator.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  const activate = async element => touch ? element.tap() : element.press('Enter')
  const focused = element => element.evaluate(el => el === document.activeElement)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    for (const [i, title] of ['Luna', 'Filtra per gusto', 'Affumicato'].entries()) {
      const block = blocks.nth(i)
      const trigger = block.locator('button[aria-haspopup="dialog"]')
      await activate(trigger)
      await panel.waitFor()
      await settle(panel)
      assert.equal(await page.getByRole('dialog', { name: title, exact: true }).count(), 1)
      const close = panel.getByRole('button', { name: 'Chiudi', exact: true })
      assert.ok(await focused(close))
      assert.ok(await close.isVisible())
      const box = await panel.boundingBox()
      assert.equal(await panel.evaluate(el => el.matches(':modal')), width < 768)
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height)
      if (i === 0) assert.equal(box.x + box.width, width - 12)
      if (i === 1) {
        assert.equal(box.x, 12)
        await page.keyboard.press('Tab')
        const filter = panel.getByRole('checkbox', { name: 'Agrumato' })
        assert.ok(await focused(filter))
        await page.keyboard.press('Space')
        assert.equal(await block.locator('output').textContent(), 'Luna · Alba')
        await page.keyboard.press('Space')
        assert.equal(await block.locator('output').textContent(), 'Luna · Bosco · Alba')
      }
      if (i === 2) assert.equal(box.y + box.height, height)
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth))
      if (width === 1440) {
        await page.mouse.click(width / 2, height / 2)
        assert.ok(await panel.isVisible())
      }
      if (i === 1) await activate(close)
      else await page.keyboard.press('Escape')
      assert.ok(await focused(trigger))
      assert.equal(await panel.count(), 0)
      await settle(page.locator('dialog.loruni-foglio').nth(i))
    }
    const first = blocks.first().locator('button[aria-haspopup="dialog"]')
    await first.press('Enter')
    await panel.waitFor()
    await page.waitForFunction(() => document.querySelector('.loruni-foglio[open]').getAnimations()
      .some(a => a.currentTime > 30 && a.currentTime < 260))
    await page.keyboard.press('Escape')
    await first.press('Enter')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.deepEqual(await panel.evaluate(el => [el.getAnimations().length, getComputedStyle(el).transform]), [0, 'none'])
    await page.keyboard.press('Escape')
    assert.ok(await focused(first))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Foglio\b/)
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
  console.log(width, 'px · Foglio, 3 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
