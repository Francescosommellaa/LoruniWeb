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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4524, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['orizzontale', 'verticale', 'scheda']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/separatore-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4524/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/separatore"]')
  assert.equal(await link.count(), 1, 'Separatore nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.separatore-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/separatore/' + id))
  const lines = blocks.locator('.loruni-separatore')
  const links = blocks.nth(1).getByRole('link')
  let stroke
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await lines.count(), 3)
    assert.equal(await blocks.getByRole('separator').count(), 1)
    assert.equal(await blocks.first().getByRole('separator').count(), 1)
    assert.equal(await blocks.locator('.loruni-separatore[aria-hidden=true]').count(), 2)
    const color = await lines.evaluateAll(nodes => {
      if (document.documentElement.scrollWidth > innerWidth) return null
      for (const [i, line] of nodes.entries()) {
        const rect = line.getBoundingClientRect()
        const parent = line.parentElement
        const style = getComputedStyle(line)
        if (!line.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
            line.tabIndex >= 0 || rect.left < 0 || rect.right > innerWidth ||
            style.borderColor === 'rgba(0, 0, 0, 0)' || style.borderStyle === 'none') return null
        if (i === 1) {
          if (rect.width !== 1 || rect.height !== parent.clientHeight || rect.height < 16 ||
              rect.left <= line.previousElementSibling.getBoundingClientRect().right ||
              rect.right >= line.nextElementSibling.getBoundingClientRect().left) return null
        } else if (rect.height !== 1 || rect.width !== parent.clientWidth || rect.width < 120) return null
      }
      const card = nodes[2].closest('.material-base')
      const box = card.getBoundingClientRect()
      const rule = nodes[2].getBoundingClientRect()
      if (rule.left !== box.left + 1 || rule.right !== box.right - 1) return null
      return getComputedStyle(nodes[0]).borderTopColor
    })
    assert.ok(color, 'Linee visibili da 1 px, a filo del bordo interno')
    assert.notEqual(color, stroke)
    stroke = color
    await links.first().focus()
    await page.keyboard.press('Tab')
    assert.ok(await links.last().evaluate(a => a === document.activeElement))
    if (touch) await links.last().tap()
    else await links.last().press('Enter')
    assert.equal(new URL(page.url()).hash, '#componenti/separatore')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await lines.evaluateAll(ns => ns.flatMap(n => n.getAnimations()).length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Separatore\b/)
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
  console.log(width, 'px · Separatore, 3 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
