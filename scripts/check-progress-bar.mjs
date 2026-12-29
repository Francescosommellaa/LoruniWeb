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
  root: 'studio', preview: { host: '127.0.0.1', port: 4688, strictPort: true }, logLevel: 'error',
})
const base = process.argv[3] || 'http://127.0.0.1:4688/'
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['base', 'massimo', 'soglie', 'colori', 'fasi', 'larghezze', 'spessori']

function compile(examples) {
  const files = []
  try {
    for (const code of examples) {
      const file = 'src/progress-' + randomUUID() + '.tsx'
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

async function measure(bar, value, max = 100) {
  const state = await bar.evaluate(async track => {
    const fill = track.querySelector('.progress-fill')
    await Promise.all(fill.getAnimations().map(a => a.finished))
    const rect = track.getBoundingClientRect()
    const label = document.getElementById(track.getAttribute('aria-labelledby'))
    return {
      range: ['min', 'now', 'max'].map(key => track.getAttribute('aria-value' + key)),
      ratio: (fill.getBoundingClientRect().right - rect.left) / rect.width,
      color: getComputedStyle(fill).backgroundColor,
      visible: [label, track, fill].every(n => n.checkVisibility({ opacityProperty: true, visibilityProperty: true })) &&
        label.innerText.trim().length > 0 && rect.left >= 0 && rect.right <= innerWidth && rect.height >= 4 &&
        getComputedStyle(fill).backgroundColor !== getComputedStyle(track).backgroundColor,
    }
  })
  assert.ok(state.visible)
  assert.deepEqual(state.range, ['0', String(value), String(max)])
  assert.ok(Math.abs(state.ratio - value / max) < .001, JSON.stringify(state))
  return state.color
}

async function check(width, height) {
  const touch = width < 700
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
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
  const link = page.locator('article a[href="#componenti/progress-bar"]')
  assert.equal(await link.count(), 1, 'Progress Bar nel catalogo')
  await activate(link)
  const article = page.locator('article.progress-bar-guide')
  const blocks = article.locator('.component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await article.locator('h2').evaluateAll(nodes => nodes.map(n => n.id)),
    [...ids, 'guida'].map(id => 'componenti/progress-bar/' + id))
  const [basic, total, dynamic, colors, phases, widths, sizes] = await blocks.all()
  const bars = block => block.getByRole('progressbar')
  const bar = bars(dynamic)
  const up = dynamic.getByRole('button', { name: /Aumenta/ })
  const down = dynamic.getByRole('button', { name: /Diminuisci/ })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    await article.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
    await measure(bars(basic), 60)
    await measure(bars(total), 3, 8)
    assert.ok(await total.getByText('3 di 8', { exact: true }).isVisible())
    const initial = await measure(bar, 60)
    await activate(up)
    assert.ok(await dynamic.getByText('70%', { exact: true }).isVisible())
    const warning = await measure(bar, 70)
    if (!touch) assert.ok(await up.evaluate(n => n.matches(':focus-visible')))
    for (let i = 0; i < 3; i++) await activate(up)
    const full = await measure(bar, 100)
    assert.equal(new Set([initial, warning, full]).size, 3)
    assert.ok(await up.isDisabled())
    assert.ok(await dynamic.getByText(/Infusione · Pronta/).isVisible())
    for (let i = 0; i < 10; i++) await activate(down)
    await measure(bar, 0)
    assert.ok(await down.isDisabled())
    for (let i = 0; i < 6; i++) await activate(up)
    assert.equal(await measure(bar, 60), initial)

    // Reverse the running transition at its midpoint, then interrupt the return.
    const motion = await dynamic.evaluate(async block => {
      const fill = block.querySelector('.progress-fill')
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      const read = () => {
        const track = fill.parentElement.getBoundingClientRect()
        return (fill.getBoundingClientRect().right - track.left) / track.width
      }
      block.querySelector('[aria-label^="Aumenta"]').click()
      await frame()
      const animations = fill.getAnimations()
      for (const animation of animations) {
        animation.pause()
        animation.currentTime = animation.effect.getTiming().duration / 2
      }
      const mid = read()
      block.querySelector('[aria-label^="Diminuisci"]').click()
      await frame()
      const reverse = fill.getAnimations().find(a => a.transitionProperty === 'transform')
      reverse.pause()
      reverse.currentTime = 0
      const start = read()
      reverse.currentTime = reverse.effect.getTiming().duration / 2
      return { times: animations.map(a => a.effect.getTiming().duration).sort(), mid, start, back: read() }
    })
    assert.deepEqual(motion.times, [170, 320])
    assert.ok(Math.abs(motion.mid - .65) < .001 && Math.abs(motion.start - motion.mid) < .001 &&
      motion.back > .6 && motion.back < motion.mid, JSON.stringify(motion))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const still = async () => assert.equal(await bar.evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await still()
    await measure(bar, 60)
    await activate(up)
    await still()
    await measure(bar, 70)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await still()
    await page.emulateMedia({ forcedColors: 'active' })
    await activate(down)
    await still()
    await measure(bar, 60)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(new Set(await Promise.all((await bars(colors).all()).map(n => measure(n, 60)))).size, 3)
    const phase = bars(phases)
    await measure(phase, 25)
    assert.match(await phase.getAttribute('aria-valuetext'), /Fase 2 di 4 · Miscelazione/)
    assert.equal(await phase.locator('.progress-stop:visible').count(), 3)
    await activate(phases.getByRole('button', { name: 'Fase successiva' }))
    await measure(phase, 50)
    assert.ok(await phases.getByText('Fase 3 di 4 · Filtraggio', { exact: true }).isVisible())
    for (let i = 0; i < 2; i++) await activate(phases.getByRole('button', { name: 'Fase successiva' }))
    await measure(phase, 100)
    await activate(phases.getByRole('button', { name: 'Ricomincia' }))
    await measure(phase, 0)
    await activate(phases.getByRole('button', { name: 'Fase successiva' }))
    assert.deepEqual(await bars(sizes).evaluateAll(nodes => nodes.map(n => n.offsetHeight)), [4, 8, 12])
    assert.deepEqual(await bars(widths).evaluateAll(nodes => nodes.map(n =>
      Math.round(100 * n.getBoundingClientRect().width / nodes[2].getBoundingClientRect().width))), [50, 75, 100])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const examples = []
    for (const block of await blocks.all()) {
      const trigger = codeToggle(block)
      await expectCode(trigger, false)
      await trigger.press('Enter')
      await expectCode(trigger, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<ProgressBar\b/)
      await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
      assert.equal(await page.evaluate(() => window.copied), code)
      examples.push(code)
      await trigger.press('Space')
      await expectCode(trigger, false)
    }
    if (width === 1440 && theme === 'light') compile(examples)
    assert.equal(page.url(), base + '#componenti/progress-bar')
  }
  await codeToggle(basic).press('Enter')
  const copy = basic.getByRole('button', { name: /^Copia codice/ })
  await copy.and(page.locator(':not([aria-disabled="true"])')).waitFor()
  await page.evaluate(() => { window.deny = true })
  await copy.press('Enter')
  await basic.getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, 'px · Progress Bar, due temi, valori, inversione, fasi, dimensioni e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server?.close()
}
