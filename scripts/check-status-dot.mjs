import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'
import { freshExample, setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4587, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'etichetta', 'passaggi']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/status-dot-' + randomUUID() + '.tsx'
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
  await page.goto('http://127.0.0.1:4587/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/status-dot"]')
  assert.equal(await link.count(), 1, 'Status Dot nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.status-dot-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/status-dot/' + id))
  const states = ['In coda', 'In corso', 'Pronto', 'Errore', 'Annullato', 'Eliminato']
  const dots = blocks.first().getByRole('img')
  const labels = blocks.nth(1).locator('.loruni-status-dot')
  const action = blocks.last().getByRole('button', { name: 'Cambia stato' })
  const output = blocks.last().locator('output')
  const advance = () => touch ? action.tap() : action.press('Enter')
  const pulses = () => output.evaluate(el => el.getAnimations({ subtree: true }).length)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    // Only the page entrance translates the article. Its descendants pulse continuously.
    await page.locator('article.status-dot-guide').evaluate(el =>
      Promise.all(el.getAnimations().map(animation => animation.finished)))
    assert.deepEqual(await dots.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-label'))), states)
    assert.deepEqual(await labels.allInnerTexts(), states)
    assert.equal(await blocks.nth(1).getByRole('img').count(), 0)
    const marks = blocks.locator('.status-dot-mark')
    assert.equal(await marks.count(), 13)
    assert.ok(await marks.evaluateAll(nodes => nodes.every(n => {
      const box = n.getBoundingClientRect()
      return n.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
        box.width === 8 && box.height === 8 && box.left >= 0 && box.right <= innerWidth &&
        n.getAttribute('aria-hidden') === 'true'
    })))
    assert.equal(new Set(await dots.evaluateAll(nodes => nodes.map(n =>
      getComputedStyle(n.querySelector('.status-dot-mark')).color))).size, 6)
    // A media interruption persists until a new state or mount, even across a theme change.
    if (theme === 'dark') await freshExample(page)
    assert.equal(await output.innerText(), 'In coda')
    const continuous = () => marks.evaluateAll(nodes => nodes.map(node => {
      const waves = node.getAnimations({ subtree: true })
      const wave = waves[0]
      return waves.length === 1 && wave.playState === 'running' &&
        wave.effect.getComputedTiming().endTime === Infinity &&
        wave.effect.getTiming().duration === 1120 &&
        wave.effect.target.offsetWidth === 8 && wave.effect.target.offsetHeight === 8
    }))
    assert.deepEqual(await continuous(), Array(13).fill(true))
    await page.waitForTimeout(3300)
    assert.deepEqual(await continuous(), Array(13).fill(true))
    await advance()
    assert.equal(await output.innerText(), 'In corso')
    assert.ok(await output.evaluate(el => {
      const [wave] = el.getAnimations({ subtree: true })
      if (!wave || wave.effect.getComputedTiming().endTime !== Infinity) return false
      wave.pause()
      const poses = [0.2, 0.6].map(t => {
        wave.currentTime = wave.effect.getTiming().duration * t
        const style = getComputedStyle(wave.effect.target)
        return [parseFloat(style.opacity), style.transform]
      })
      wave.play()
      return poses[0][0] > poses[1][0] && poses[1][0] > 0 && poses[0][1] !== poses[1][1]
    }))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await pulses(), 0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await pulses(), 0)
    assert.ok(await marks.evaluateAll(nodes => nodes.every(node => !node.getAnimations({ subtree: true }).length)))
    await advance()
    assert.equal(await output.innerText(), 'Pronto')
    assert.equal(await pulses(), 1)
    await advance()
    assert.equal(await pulses(), 1)
    await advance()
    await advance()
    assert.equal(await output.innerText(), 'Pronto')
    assert.equal(await pulses(), 1)
    await page.emulateMedia({ forcedColors: 'active' })
    await advance()
    assert.equal(await output.innerText(), 'In coda')
    assert.equal(await pulses(), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await pulses(), 0)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<StatusDot\b/)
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
  console.log(width, 'px · Status Dot, 3 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [768, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
