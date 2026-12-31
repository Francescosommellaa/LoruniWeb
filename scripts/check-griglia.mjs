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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4516, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['guide', 'base', 'unite', 'responsive', 'unite-responsive', 'colonne', 'righe',
  'sovrapposte', 'ritaglio', 'croci', 'tratteggio', 'pagina']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/griglia-' + randomUUID() + '.tsx'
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

async function check(width, height, columns) {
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
  await page.goto('http://127.0.0.1:4516/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/griglia"]')
  assert.equal(await link.count(), 1, 'Griglia nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.griglia-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/griglia/' + id))
  const grids = blocks.locator('.loruni-griglia')
  const cells = i => grids.nth(i).locator('.griglia-cella')
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await grids.count(), 12)
    assert.deepEqual(await grids.evaluateAll(nodes => nodes.map(n => {
      const s = getComputedStyle(n)
      return [s.gridTemplateColumns.split(' ').length, s.gridTemplateRows.split(' ').length]
    })), [[5, 2], [3, 2], [3, 2], [columns, 6 / columns], [columns, 6 / columns],
      [12, 3], [12, 3], [12, 3], [3, 4], [3, 2], [1, 1], [1, 1]])
    assert.ok(await grids.evaluateAll(nodes => document.documentElement.scrollWidth <= innerWidth &&
      nodes.every(n => n.checkVisibility({ opacityProperty: true }) && n.clientHeight >= 48 &&
        n.scrollWidth <= n.clientWidth && n.querySelector('.griglia-linee[aria-hidden=true]') &&
        [...n.querySelectorAll('.griglia-cella')].every(c => c.scrollWidth <= c.clientWidth && c.offsetHeight > 0))))
    assert.deepEqual(await cells(1).allTextContents(), ['1', '2', '3', '4', '5', '6'])
    assert.deepEqual(await cells(4).allTextContents(), ['1 + 2', '3', '4', '5 + 6'])
    for (const i of [2, 4]) {
      const [a, b, c, d] = await cells(i).evaluateAll(ns => ns.map(n => n.getBoundingClientRect().toJSON()))
      const vertical = i === 4 && columns === 1
      assert.ok(vertical ? a.height > 2 * b.height - 1 && d.height > 2 * c.height - 1 :
        a.width > 2 * b.width - 1 && d.width > 2 * c.width - 1)
      assert.ok(await cells(i).evaluateAll(ns => [ns[0], ns[3]].every(n =>
        !getComputedStyle(n).backgroundColor.endsWith(', 0)'))))
    }
    assert.deepEqual(await grids.evaluateAll(nodes => nodes.slice(5, 7).map(n =>
      ['::before', '::after'].map(p => getComputedStyle(n.querySelector('.griglia-linee'), p).backgroundImage !== 'none'))),
    [[true, false], [false, true]])
    const [first, second] = await cells(7).evaluateAll(ns => ns.map(n => n.getBoundingClientRect().toJSON()))
    assert.ok(first.right > second.left && first.bottom > second.top)
    assert.equal(await cells(8).count(), 5)
    assert.equal(await grids.locator('.griglia-croci[aria-hidden=true]').count(), 3)
    assert.deepEqual(await grids.evaluateAll(ns => ns.slice(9).map(n => getComputedStyle(n).borderTopStyle)),
      ['solid', 'dashed', 'dashed'])
    assert.ok(await grids.nth(11).evaluate(n => n.parentElement.clientWidth > n.offsetWidth))
    if (!touch) {
      const cell = cells(1).first()
      await cell.hover()
      await cell.evaluate(n => Promise.all(n.getAnimations().map(a => a.finished)))
      await page.mouse.move(0, 0)
      await page.waitForFunction(() => document.querySelector('.griglia-cella').getAnimations().length > 0)
      await cell.hover()
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await grids.evaluateAll(ns => ns.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Griglia\b/)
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
  console.log(width, 'px · Griglia, 12 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960, 3], [768, 960, 2], [390, 844, 1], [320, 740, 1]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
