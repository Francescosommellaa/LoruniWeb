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
  root: 'studio', preview: { host: '127.0.0.1', port: 4635, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4635/'
const browser = await chromium.launch({ channel: 'chrome' })

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/error-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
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

function inspect(messages) {
  const ctx = document.createElement('canvas').getContext('2d')
  function luminance(color) {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, n => n / 255)
      .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4)
    return .2126 * r + .7152 * g + .0722 * b
  }
  return messages.map(el => {
    let backdrop = el
    while (backdrop.parentElement && getComputedStyle(backdrop).backgroundColor === 'rgba(0, 0, 0, 0)') {
      backdrop = backdrop.parentElement
    }
    const style = getComputedStyle(el)
    const fg = luminance(style.color)
    const bg = luminance(getComputedStyle(backdrop).backgroundColor)
    const icon = el.querySelector('svg[aria-hidden=true]')
    const visible = node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      node.getBoundingClientRect().left >= 0 && node.getBoundingClientRect().right <= innerWidth
    return {
      contrast: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05),
      visible: visible(el) && visible(icon) && el.innerText.trim().length > 8 &&
        el.scrollWidth <= el.clientWidth && getComputedStyle(icon).color === style.color,
      size: [parseFloat(style.fontSize), icon.getBoundingClientRect().width],
    }
  })
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.status()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(base).origin) errors.push(r.url()) })
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  const activate = el => touch ? el.tap() : el.press('Enter')
  await page.goto(base + '#componenti')
  await page.locator('article .index-group').first().waitFor()
  const entry = page.locator('article a[href="#componenti/error"]')
  assert.equal(await entry.count(), 1, 'Error nel catalogo')
  await activate(entry)
  const guide = page.locator('article.component-documentation.error-guide')
  await guide.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await guide.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)))
  const blocks = guide.locator('.component-example')
  assert.deepEqual(await guide.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    ['base', 'etichetta', 'senza-etichetta', 'dimensioni', 'card', 'card-azione', 'riferimento', 'guida'].map(id => 'componenti/error/' + id))
  const messages = guide.locator('.loruni-error')
  const demo = blocks.first()
  const status = demo.locator('[aria-live="polite"]')
  const retry = demo.getByRole('button', { name: 'Riprova', exact: true })
  const reset = demo.getByRole('button', { name: 'Mostra errore', exact: true })
  const details = blocks.last().getByRole('button', { name: 'Riferimento richiesta', exact: true })
  const reference = blocks.last().getByText('CARTA-7F2A', { exact: true })
  const animated = () => status.locator('svg').evaluate(el => el.getAnimations().length)
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    const samples = await messages.evaluateAll(inspect)
    assert.equal(samples.length, 9)
    assert.ok(samples.every(s => s.visible && s.contrast >= 4.5), JSON.stringify(samples))
    assert.deepEqual(samples.slice(3, 6).map(s => s.size), [[14, 16], [16, 20], [18, 24]])
    assert.deepEqual(samples[0].size, [16, 20])
    assert.match(await messages.nth(0).innerText(), /^Errore\b.*carta/i)
    assert.match(await messages.nth(1).innerText(), /^Analcolici\b/)
    assert.doesNotMatch(await messages.nth(2).innerText(), /^Errore\b/)
    assert.equal(await reference.isVisible(), false)
    await simulate(blocks.last().getByRole('link', { name: 'Contattaci' }), activate)
    await activate(details)
    await reference.waitFor()
    assert.equal(await details.getAttribute('aria-expanded'), 'true')
    await details.press('Space')
    await reference.waitFor({ state: 'hidden' })
    assert.equal(await details.getAttribute('aria-expanded'), 'false')
    await activate(retry)
    const busy = demo.locator('button[aria-busy=true]')
    assert.equal(await busy.getAttribute('aria-disabled'), 'true')
    await busy.press('Space')
    await reset.waitFor()
    assert.match(await status.innerText(), /Luna/)
    assert.equal(await status.locator('.loruni-error').count(), 0)
    if (!touch) assert.ok(await reset.evaluate(el => el.matches(':focus-visible')))
    await activate(reset)
    assert.ok(await retry.isVisible())
    const frames = await status.locator('svg').evaluate(el => {
      const [motion] = el.getAnimations()
      motion.pause()
      return [.25, .75].map(t => {
        motion.currentTime = motion.effect.getTiming().duration * t
        return el.getBoundingClientRect().width
      })
    })
    assert.ok(frames[0] < frames[1] && frames[1] < 20)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await animated(), 0)
    assert.equal((await status.locator('svg').boundingBox()).width, 20)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    assert.equal(await animated(), 0)
    await page.emulateMedia({ forcedColors: 'active' })
    await activate(retry)
    await activate(reset)
    assert.equal(await animated(), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await animated(), 0)
    assert.equal(page.url(), base + '#componenti/error')
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Error\b/)
      const copy = block.getByRole('button', { name: /^Copia codice/ })
      await copy.press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      sources.push(code)
      await toggle.press('Space')
      await expectCode(toggle, false)
    }
    if (width === 1440 && theme === 'light') compile(sources)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().locator('button[aria-label^="Copia codice"]:not([aria-disabled])').press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Error, temi, 7 esempi, contrasto, riprova, riferimento, movimento e codice OK')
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
