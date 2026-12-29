import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer, preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4496, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4496/#componenti'
const ids = ['base', 'valore', 'scala', 'intervalli', 'secondario', 'archi', 'attesa',
  'spicchio', 'spicchio-dimensioni', 'spicchio-colori']

async function checkPieInputs() {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } })
  try {
    const { Misura } = await vite.ssrLoadModule('/src/components/Misura.tsx')
    for (const [value, expected] of [[-2, 0], [101, 100], [NaN, 0], [Infinity, 0], [-Infinity, 0], [12.5, 12.5]]) {
      const html = renderToStaticMarkup(createElement(Misura, {
        variant: 'pie', value, size: 32, width: 24, height: 16, 'aria-label': 'Scorta',
      }))
      assert.match(html, /role="img"/)
      assert.ok(html.includes('aria-label="Scorta · ' + expected + '%"'))
      assert.ok(html.includes('--misura-value:' + expected))
      assert.ok(html.includes('width:24px') && html.includes('height:16px'))
    }
  } finally {
    await vite.close()
  }
}

async function checkPie(page, blocks) {
  const samples = blocks.locator('.misura-pie')
  assert.equal(await samples.count(), 13)
  const pies = index => blocks.nth(index).locator('.misura-pie')
  assert.deepEqual(await pies(7).evaluateAll(nodes => nodes.map(n => n.parentElement.innerText.trim())),
    ['0%', '25%', '50%', '75%', '100%'])
  assert.deepEqual(await pies(8).evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().width)), [13, 16, 24, 32])
  assert.deepEqual(await pies(9).evaluateAll(nodes => nodes.map(n => getComputedStyle(n).color ===
    getComputedStyle(n.parentElement).color)), [true, false, false, false])
  assert.equal(await pies(9).evaluateAll(nodes => new Set(nodes.map(n => getComputedStyle(n).color)).size), 4)
  for (const icon of await samples.all()) {
    await icon.scrollIntoViewIfNeeded()
    assert.ok(await icon.evaluate(n => {
      const bounds = n.getBoundingClientRect()
      return bounds.width === bounds.height && bounds.left >= 0 && bounds.right <= innerWidth &&
        n.checkVisibility({ opacityProperty: true }) && n.getAttribute('aria-hidden') === 'true' &&
        n.parentElement.innerText.includes('%') && [...n.querySelectorAll('circle')].length === 2 &&
        [...n.querySelectorAll('circle')].every(c => getComputedStyle(c).stroke === getComputedStyle(n).color)
    }))
  }
  // Sample the painted sector in each quadrant, starting at the top right.
  assert.deepEqual(await pies(7).evaluateAll(nodes => nodes.map(n => {
    const sector = n.querySelector('circle:last-child')
    const inverse = sector.getCTM().inverse()
    return [[10, 6], [10, 10], [6, 10], [6, 6]].map(([x, y]) =>
      Number(sector.isPointInStroke(new DOMPoint(x, y).matrixTransform(inverse)))).join('')
  })), ['0000', '1000', '1100', '1110', '1111'])
  const input = blocks.nth(8).getByRole('slider')
  const length = () => pies(8).first().evaluate(n => parseFloat(getComputedStyle(n.lastElementChild).strokeDasharray))
  assert.equal(await length(), 50)
  await input.press('End')
  await page.waitForFunction(() => {
    const icon = document.querySelector('[aria-labelledby="componenti/misura/spicchio-dimensioni"] .misura-pie')
    const value = parseFloat(getComputedStyle(icon.lastElementChild).strokeDasharray)
    return value > 55 && value < 99
  })
  await input.press('Home')
  assert.ok(await length() > 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await length(), 0)
  await input.press('End')
  assert.equal(await length(), 100)
  await input.press('Home')
  for (let i = 0; i < 5; i++) await input.press('PageUp')
  assert.equal(await length(), 50)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.equal(await samples.evaluateAll(nodes => nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
}

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/misura-' + randomUUID() + '.tsx'
      writeFileSync(file, source, { flag: 'wx' })
      files.push(file)
    }
    execFileSync(process.execPath, ['node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit',
      '--strict', '--skipLibCheck', '--target', 'es2023', '--module', 'esnext', '--moduleResolution',
      'bundler', '--jsx', 'react-jsx', '--types', 'vite/client', ...files], { stdio: 'inherit' })
  } finally {
    for (const file of files) unlinkSync(file)
  }
}

async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.setDefaultTimeout(5000)
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(text) {
      if (window.deny) throw Error('denied')
      window.copied = text
    },
  } }))
  await page.goto(url)
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/misura"]')
  assert.equal(await link.count(), 1, 'Misura nel catalogo')
  await link.click()
  const blocks = page.locator('.misura-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/misura/' + id))
  const rings = i => blocks.nth(i).getByRole('progressbar')
  const values = i => rings(i).evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-valuenow')))
  const arcs = i => rings(i).first().locator('circle').evaluateAll(nodes => nodes.map(n => {
    const s = getComputedStyle(n)
    return { length: parseFloat(s.strokeDasharray), color: s.stroke, opacity: +s.opacity }
  }))
  const slider = blocks.first().getByRole('slider')
  const active = () => rings(0).last().evaluate(n => parseFloat(getComputedStyle(n.querySelector('.misura-fill')).strokeDasharray))
  const busy = blocks.nth(6).getByRole('button', { name: 'Mostra risultato' })
  for (const theme of ['light', 'dark']) {
    await setTheme(page, theme)
    await page.evaluate(() => document.fonts.ready)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(await rings(0).evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().width)), [20, 32, 64, 128])
    assert.deepEqual(await values(0), Array(4).fill('50'))
    assert.deepEqual(await rings(1).allTextContents(), ['80', '100', '80', '100', '80', '100'])
    assert.deepEqual(await values(2), ['14', '34', '68'])
    assert.equal(await rings(2).evaluateAll(nodes => new Set(nodes.map(n => getComputedStyle(n.querySelector('.misura-fill')).stroke)).size), 3)
    assert.deepEqual(await values(3), Array.from({ length: 11 }, (_, i) => String(i * 10)))
    assert.equal(await rings(3).evaluateAll(nodes => new Set(nodes.map(n => getComputedStyle(n.querySelector('.misura-fill')).stroke)).size), 11)
    assert.notEqual((await arcs(4))[0].color, (await arcs(0))[0].color)
    const [remaining, filled] = await arcs(5)
    assert.equal(remaining.length, filled.length)
    assert.ok(filled.length > 40 && filled.length < 50 && remaining.color !== filled.color)
    assert.ok((await arcs(0))[0].length < (await arcs(0))[1].length)
    assert.deepEqual(await values(6), Array(4).fill(null))
    for (const ring of await blocks.getByRole('progressbar').all()) {
      await ring.scrollIntoViewIfNeeded()
      assert.ok(await ring.evaluate(n => {
        const box = n.getBoundingClientRect()
        const label = document.getElementById(n.getAttribute('aria-labelledby'))
        const stroke = parseFloat(getComputedStyle(n.querySelector('.misura-fill')).strokeWidth)
        if (stroke !== (n.dataset.size === '20' ? 15 : 10)) return false
        return label?.innerText.trim() && label.checkVisibility({ opacityProperty: true }) &&
          box.x >= 0 && box.right <= innerWidth && box.height === box.width &&
          n.querySelector('svg').checkVisibility({ opacityProperty: true }) &&
          n.getAttribute('aria-valuemin') === '0' && n.getAttribute('aria-valuemax') === '100'
      }))
    }
    await slider.press('End')
    assert.deepEqual(await values(0), Array(4).fill('100'))
    await page.waitForFunction(() => {
      const dash = parseFloat(getComputedStyle(document.querySelector('.misura-fill')).strokeDasharray)
      return dash > 53 && dash < 98
    })
    await slider.press('Home')
    assert.ok(await active() > 0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    assert.equal(await active(), 0)
    assert.equal((await arcs(0))[1].opacity, 0)
    await slider.press('End')
    assert.equal(await active(), 100)
    assert.equal((await arcs(0))[0].opacity, 0)
    assert.equal(await blocks.locator('.loruni-misura').evaluateAll(nodes =>
      nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
    if (width < 700) await busy.tap()
    else await busy.press('Enter')
    assert.deepEqual(await values(6), Array(4).fill('72'))
    await slider.press('Home')
    for (let i = 0; i < 5; i++) await slider.press('PageUp')
    assert.deepEqual(await values(0), Array(4).fill('50'))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await blocks.nth(6).getByRole('button', { name: 'Ricalcola' }).press('Space')
    assert.ok(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).some(a => a.playState === 'running')))
    await page.emulateMedia({ forcedColors: 'active' })
    assert.equal(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await checkPie(page, blocks)
    const sources = []
    for (const block of await blocks.all()) {
      const toggle = codeToggle(block)
      await expectCode(toggle, false)
      await toggle.press('Enter')
      await expectCode(toggle, true)
      const code = await block.locator('pre code').innerText()
      assert.match(code, /<Misura\b/)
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
  console.log(width, 'px · Misura, dieci esempi, temi, movimento e codice OK')
}

try {
  await checkPieInputs()
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
