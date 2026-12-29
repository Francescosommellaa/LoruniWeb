import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { setTheme } from './studio-theme.mjs'
import { codeToggle, expectCode } from './studio-code-panel.mjs'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4496, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const url = 'http://127.0.0.1:4496/#componenti'
const ids = ['base', 'valore', 'scala', 'intervalli', 'secondario', 'archi', 'attesa']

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
  const busy = blocks.last().getByRole('button', { name: 'Mostra risultato' })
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
    await blocks.last().getByRole('button', { name: 'Ricalcola' }).press('Space')
    assert.ok(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).some(a => a.playState === 'running')))
    await page.emulateMedia({ forcedColors: 'active' })
    assert.equal(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).length), 0)
    await page.emulateMedia({ forcedColors: 'none' })
    assert.equal(await rings(6).last().evaluate(n => n.getAnimations({ subtree: true }).length), 0)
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
  console.log(width, 'px · Misura, sette esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) await check(...size)
} finally {
  await browser.close()
  await server.close()
}
