import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4794, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4794/'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(code) {
  const file = 'src/input-' + randomUUID() + '.tsx'
  writeFileSync(file, code, { flag: 'wx' })
  try {
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'),
      '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2023',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      '--types', 'vite/client', file], { stdio: 'inherit' })
  } finally {
    unlinkSync(file)
  }
}

async function check(width, height) {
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
  await page.goto(base + '#componenti/text-input')
  assert.equal(await page.locator('article h1').innerText(), 'Input')
  const article = page.locator('article.component-documentation.input-guide')
  const sections = ['dimensioni', 'affissi', 'segmenti', 'ricerca', 'scorciatoia', 'etichetta',
    'arrotondati', 'icone', 'password', 'disabled', 'validazione', 'sola-lettura', 'guida']
  assert.deepEqual(await article.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    sections.map(id => 'componenti/input/' + id))
  assert.equal(await article.locator('a[href="#componenti"]').count(), 0)
  const blocks = article.locator('.component-example')
  assert.equal(await blocks.count(), 12)
  for (const id of sections) {
    await page.goto(base + '#componenti/input/' + id)
    await page.waitForFunction(hash => document.activeElement?.id === hash, 'componenti/input/' + id)
    assert.ok(await article.locator('h2:focus').isVisible())
  }
  await page.goto(base + '#componenti/input')
  const requests = []
  page.on('request', r => {
    if (['document', 'xhr', 'fetch', 'ping'].includes(r.resourceType()) || new URL(r.url()).origin !== new URL(base).origin)
      requests.push(r.url())
  })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const inputs = article.locator('.loruni-field input')
    assert.ok(await inputs.evaluateAll(nodes => nodes.every(field =>
      !field.form && !!field.labels.length && field.checkVisibility({ opacityProperty: true }) &&
      field.getBoundingClientRect().right <= innerWidth && field.getBoundingClientRect().x >= 0)))
    const disabled = article.locator('section[aria-labelledby="componenti/input/disabled"]')
    assert.equal(await disabled.locator('input:disabled').count(), 8)
    assert.equal(await disabled.locator('input[role=combobox]:disabled').count(), 2)
    assert.equal(await disabled.locator('input:not([role=combobox]):disabled').count(), 6)
    assert.equal(await disabled.locator('select:disabled').count(), 2)
    assert.equal(await disabled.locator('.example-row :enabled').count(), 0)
    const sizes = blocks.first().locator('input')
    assert.deepEqual(await sizes.evaluateAll(nodes => nodes.map(el => el.offsetHeight)), [32, 40, 48])
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.ok(code.includes("import { Input } from './components/Input'"))
      assert.equal(code.match(/<Input\b/g)?.length, await block.locator('.example-row input:not([role=combobox])').count())
      await page.evaluate(() => { window.copied = null })
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      await page.waitForFunction(() => window.copied !== null)
      assert.equal(await page.evaluate(() => window.copied), code)
      if (!touch && theme === 'light') compile(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await codeToggle(blocks.first()).press('Enter')
  await page.evaluate(() => { window.deny = true })
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.equal(page.url(), base + '#componenti/input')
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Input, 12 esempi, ancore, temi e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
