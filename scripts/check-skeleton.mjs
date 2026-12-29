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
const server = process.argv[3] ? null : await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4545, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['dimensioni', 'contenuto', 'forme', 'statico']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/skeleton-' + randomUUID() + '.tsx'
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
  await page.goto((process.argv[3] || 'http://127.0.0.1:4545/') + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/skeleton"]')
  assert.equal(await link.count(), 1, 'Skeleton nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.skeleton-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/skeleton/' + id))
  const dimensions = nodes => nodes.map(n => [n.offsetLeft, n.offsetTop, n.offsetWidth, n.offsetHeight])
  const motion = node => node.getAnimations({ subtree: true }).length
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    for (const [i, block] of (await blocks.all()).entries()) {
      const control = block.getByRole('switch')
      const region = block.locator('[aria-live="polite"][aria-busy]')
      const items = region.locator('.loruni-skeleton')
      const toggle = async () => {
        if (touch) await control.tap()
        else await control.press('Space')
      }
      assert.equal(await control.isChecked(), true)
      assert.equal(await region.getAttribute('aria-busy'), 'true')
      assert.equal(await items.count(), [2, 3, 3, 3][i])
      assert.ok(await items.evaluateAll(nodes => nodes.every(n => n.inert && n.ariaHidden === 'true' &&
        n.checkVisibility({ opacityProperty: true }) && n.offsetHeight > 0 && n.offsetWidth > 0 &&
        getComputedStyle(n).backgroundColor !== 'rgba(0, 0, 0, 0)' &&
        (!n.firstElementChild || getComputedStyle(n.firstElementChild).opacity === '0'))))
      if (i === 2) assert.deepEqual(await items.evaluateAll(nodes =>
        nodes.map(n => getComputedStyle(n).borderRadius)), ['9999px', '8px', '0px'])
      const before = await items.evaluateAll(dimensions)
      await toggle()
      assert.equal(await region.getAttribute('aria-busy'), 'false')
      assert.ok(await items.evaluateAll(nodes => nodes.every(n => !n.inert && !n.ariaHidden &&
        getComputedStyle(n).backgroundColor === 'rgba(0, 0, 0, 0)' &&
        n.firstElementChild.checkVisibility({ opacityProperty: true, visibilityProperty: true }))))
      assert.match(await region.innerText(), [/Luna/, /Bergamotto/, /Capsula/, /Salvia/][i])
      assert.deepEqual(await items.evaluateAll(dimensions), before)
      if (!touch) assert.ok(await control.evaluate(el => el === document.activeElement))
      await toggle()
      assert.equal(await region.getAttribute('aria-busy'), 'true')
      assert.deepEqual(await items.evaluateAll(dimensions), before)
      const first = items.first()
      assert.equal(await first.evaluate(motion), i === 3 ? 0 : 1)
      if (i !== 3) {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        assert.equal(await first.evaluate(motion), 0)
        await toggle()
        await toggle()
        assert.equal(await first.evaluate(motion), 0)
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        assert.equal(await first.evaluate(motion), 0)
      }
      assert.ok(await region.evaluate(el => el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth))
    }
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Skeleton\b/)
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
  console.log(width, 'px · Skeleton, 4 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
