import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { simulate } from './demo-actions.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'
import { setTheme } from './studio-theme.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4623, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4623/'
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'azione', 'risultati']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/empty-state-' + randomUUID() + '.tsx'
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
  page.setDefaultTimeout(6000)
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
  const activate = (el, key = 'Enter') => touch ? el.tap() : el.press(key)
  const focused = el => el.evaluate(node => node === document.activeElement)
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/empty-state"]')
  assert.equal(await link.count(), 1, 'Empty State nel catalogo')
  await activate(link)
  const guide = page.locator('article.component-documentation.empty-state-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  const blocks = guide.locator('.component-example')
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    [...ids, 'guida'].map(id => 'componenti/empty-state/' + id))
  const states = guide.locator('.loruni-empty-state')
  const action = blocks.nth(1)
  const save = action.getByRole('button', { name: 'Salva Luna' })
  const undo = action.getByRole('button', { name: 'Rimuovi Luna' })
  const help = action.getByRole('link', { name: 'Guida ai preferiti' })
  const results = blocks.last().locator('[aria-live="polite"]')
  const filter = blocks.last().getByRole('switch', { name: 'Senza alcol' })
  const message = results.locator('.empty-state-copy')
  const motion = () => message.evaluate(el => el.getAnimations().length)
  const colors = []
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    assert.equal(await states.count(), 3)
    assert.deepEqual(await states.locator('h3').allInnerTexts(),
      ['Nessuna serata in programma', 'Nessun cocktail salvato', 'Nessun cocktail senza alcol'])
    assert.equal(await states.first().locator('button, a, [tabindex]').count(), 0)
    assert.equal(await states.locator('p').count(), 3)
    assert.ok(await states.locator('h3, p, a, button, .empty-state-icon svg').evaluateAll(nodes =>
      nodes.every(el => {
        const box = el.getBoundingClientRect()
        if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
          box.width <= 0 || box.height <= 0 || box.left < 0 || box.right > innerWidth) return false
        if (el.tagName !== 'BUTTON') return el.scrollWidth <= el.clientWidth
        // Primary paints through its transparent border. Measure the label and wave separately.
        const label = el.querySelector('.button-content')
        const text = label.getBoundingClientRect()
        const group = el.parentElement.getBoundingClientRect()
        const wave = el.querySelector('.button-wave').getBoundingClientRect()
        return label.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          label.scrollWidth <= label.clientWidth && label.scrollHeight <= label.clientHeight &&
          text.width > 0 && text.height > 0 &&
          text.left >= box.left && text.right <= box.right && text.top >= box.top && text.bottom <= box.bottom &&
          box.left >= group.left && box.right <= group.right && box.top >= group.top && box.bottom <= group.bottom &&
          wave.left === box.left && wave.right === box.right && wave.top === box.top && wave.bottom === box.bottom
      })))
    assert.equal(await action.locator('.empty-state-icon[aria-hidden="true"] svg image').count(), 1)
    colors.push(await states.first().locator('p').evaluate(p => getComputedStyle(p).color))
    await simulate(help, el => activate(el))
    await activate(save)
    assert.equal(await action.locator('.loruni-empty-state').count(), 0)
    assert.ok(await action.getByText('Luna', { exact: true }).isVisible())
    assert.ok(await focused(undo))
    await activate(undo, 'Space')
    assert.ok(await focused(save))
    await save.press('Tab')
    assert.ok(await focused(help))

    assert.equal(await filter.isChecked(), true)
    assert.equal(await results.locator('li').count(), 0)
    await activate(filter, 'Space')
    assert.equal(await results.locator('.loruni-empty-state').count(), 0)
    assert.deepEqual(await results.locator('li').allInnerTexts(), ['Luna', 'Bosco'])
    if (!touch) assert.ok(await focused(filter))
    await activate(filter, 'Space')
    assert.equal(await filter.isChecked(), true)
    assert.ok(await message.isVisible())
    // Sample the real entrance and stop it in flight.
    const frames = await message.evaluate(el => {
      const transition = el.getAnimations().find(a => a.transitionProperty === 'translate')
      transition.pause()
      return [0, 105].map(ms => {
        transition.currentTime = ms
        return getComputedStyle(el).translate
      })
    })
    assert.deepEqual(frames, ['0px 4px', '0px 2px'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await motion(), 0)
    assert.equal(await message.evaluate(el => getComputedStyle(el).translate), 'none')
    await activate(filter, 'Space')
    await activate(filter, 'Space')
    assert.equal(await motion(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await motion(), 0)
    await page.emulateMedia({ forcedColors: 'active' })
    await filter.evaluate(input => { input.click(); input.click() })
    assert.equal(await motion(), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await motion(), 0)
    assert.equal(page.url(), base + '#componenti/empty-state')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<EmptyState\b/)
      const copy = block.getByRole('button', { name: /^Copia codice/ })
      await copy.press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      assert.equal(await copy.getAttribute('aria-disabled'), 'true')
      await block.locator('button[data-confirmed]').waitFor({ state: 'detached' })
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
  }
  assert.notEqual(colors[0], colors[1])
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  for (const id of [...ids, 'guida']) {
    await page.goto(base + '#componenti/empty-state/' + id)
    await guide.locator('h2[id="componenti/empty-state/' + id + '"]:focus').waitFor()
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Empty State, tre esempi, temi, focus, movimento, codice e ancore OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    try { await check(...size) } catch (error) {
      console.error(size, error)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
  await server?.close()
}
