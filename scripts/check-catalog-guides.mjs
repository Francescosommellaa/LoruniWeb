import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const migrated = [
  'breadcrumbs', 'textarea', 'select', 'combobox', 'multiselect', 'date-picker', 'time-picker',
  'checkbox', 'radio-button', 'slider', 'range-slider', 'file-upload', 'banner', 'brace', 'cursor',
]

// The last examples in these guides describe states of the preceding variants.
const lastStates = {
  button: ['disabled', 'loading'],
  'action-button': ['disabled', 'attesa'],
  'split-button': ['disabled'],
  switch: ['disabled'],
  input: ['disabled', 'validazione', 'sola-lettura'],
  'number-input': ['disabled', 'validazione', 'sola-lettura'],
  'destructive-confirmation-input': ['disabled', 'errore'],
  filtri: ['sola-lettura'],
  fieldset: ['disabled', 'errore', 'avviso'],
  collapse: ['disabled'],
  misura: ['attesa'],
  modal: ['disabilitate'],
}

function readingOrder(sections, slug) {
  const common = ['dimensioni', 'disabled', 'caricamento', 'validazione', 'sola-lettura', 'guida']
  if (sections.includes('dimensioni')) assert.equal(sections[0], 'dimensioni')
  if (slug === 'progress-bar') assert.deepEqual(sections.slice(0, 2), ['larghezze', 'spessori'])
  const states = lastStates[slug]
  if (states) assert.deepEqual(sections.slice(-states.length - 1, -1), states, slug)
  assert.equal(sections.at(-1), 'guida')
  assert.deepEqual(sections.filter(id => common.includes(id)), common.filter(id => sections.includes(id)))
}

assert.throws(() => readingOrder(['dimensioni', 'validazione', 'disabled', 'guida']), assert.AssertionError)

function compile(snippets) {
  const files = []
  try {
    for (const [name, code] of snippets) {
      const file = 'src/' + name + '-' + randomUUID() + '.tsx'
      writeFileSync(file, code, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, [resolve(require.resolve('typescript/package.json'), '../bin/tsc'),
      '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2023',
      '--module', 'esnext', '--moduleResolution', 'bundler', '--jsx', 'react-jsx',
      '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 0 }, logLevel: 'error' })
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })

async function check(width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700,
    colorScheme: theme, reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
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
  await page.locator('.index-group').first().waitFor()
  const routes = await page.locator('.index-group a').evaluateAll(nodes => nodes.map(a => a.hash))
  assert.ok(routes.length >= 49)
  for (const slug of migrated) assert.ok(routes.includes('#componenti/' + slug), slug)
  await page.keyboard.press('Control+k')
  await page.locator('.search-results a').first().waitFor()
  const destinations = await page.locator('.search-results a').evaluateAll(nodes => nodes.map(a => a.hash))
  await page.keyboard.press('Escape')
  const snippets = new Map()
  const missing = []
  for (const route of routes) {
    await page.goto(base + route)
    await page.waitForFunction(hash => location.hash === hash && document.querySelector('main article h1')?.innerText ===
      document.title.split(' · ')[0] && !document.querySelector('.index-group'), route)
    const article = page.locator('main article')
    if (!await article.locator('.component-example').count()) {
      missing.push(route)
      continue
    }
    assert.ok(await article.locator('.lead').isVisible(), route)
    assert.equal(await article.locator('a[href="#componenti"], .components-link').count(), 0, route)
    assert.ok(await page.locator('header nav a[href="#componenti"][aria-current=page]').isVisible(), route)
    const heading = article.locator('.documentation-practices h2')
    assert.equal(await heading.innerText(), 'Buone pratiche', route)
    assert.equal(await heading.getAttribute('id'), route.slice(1) + '/guida')
    const blocks = article.locator(':scope > .component-example')
    const ids = await article.locator(':scope > section > h2, .example-heading > h2').evaluateAll(nodes => nodes.map(n => n.id))
    assert.equal(new Set(ids).size, await blocks.count() + 1, route)
    for (const id of ids) {
      assert.ok(id.startsWith(route.slice(1) + '/') && destinations.includes('#' + id), id)
    }
    assert.equal(await article.locator(':scope > .loruni-separatore').count(), ids.length + 1, route)
    assert.equal(await blocks.locator('button.collapse-trigger[aria-expanded=false]').filter({ hasText: /^Mostra codice$/ }).count(),
      await blocks.count(), route)
    const slug = route.split('/')[1]
    readingOrder(ids.map(id => id.split('/').at(-1)), slug)
    assert.deepEqual(destinations.filter(hash => hash.startsWith(route + '/')), ids.map(id => '#' + id), route)
    if (!migrated.includes(slug)) continue
    for (const id of ids) {
      await page.goto(base + '#' + id)
      await page.waitForFunction(id => document.activeElement?.id === id, id)
      assert.ok(await article.locator('h2:focus').isVisible(), id)
      if (id.endsWith('/guida')) continue
      const demo = blocks.and(page.locator('[aria-labelledby="' + id + '"]'))
      const toggle = codeToggle(demo)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await demo.locator('pre code[data-language=tsx]').innerText()
      assert.match(code, /export (default )?function /, id)
      const copy = demo.getByRole('button', { name: /^Copia codice/ })
      await page.evaluate(deny => { window.deny = deny; window.copied = null }, theme === 'dark')
      await copy.press('Enter')
      if (theme === 'dark') {
        await demo.getByText('Copia manualmente il codice qui sotto.', { exact: true }).waitFor()
        assert.equal(await page.evaluate(() => window.copied), null)
      } else {
        await page.waitForFunction(() => window.copied !== null)
        assert.equal(await page.evaluate(() => window.copied), code, id)
      }
      snippets.set(id.replaceAll('/', '-'), code)
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
  }
  assert.deepEqual(missing, [], 'Schede senza esempi nel template')
  assert.deepEqual(errors, [])
  if (width === 1440 && theme === 'light') compile(snippets)
  console.log(width, theme, routes.length, 'guide ·', snippets.size, 'esempi migrati')
  await page.close()
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
