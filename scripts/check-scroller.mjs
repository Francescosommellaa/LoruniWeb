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
const server = await preview({ root: 'studio', preview: { host: '127.0.0.1', port: 4683, strictPort: true }, logLevel: 'error' })
const browser = await chromium.launch({ channel: 'chrome' })
const ids = ['verticale', 'orizzontale', 'libero', 'verticale-pulsanti', 'orizzontale-pulsanti']

function compile(sources) {
  const files = []
  try {
    for (const source of sources) {
      const file = 'src/scroller-' + randomUUID() + '.tsx'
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

async function check(width, height, theme) {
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
  await page.goto('http://127.0.0.1:4683/#componenti')
  await page.locator('article .index-group').first().waitFor()
  const link = page.locator('article a[href="#componenti/scroller"]')
  assert.equal(await link.count(), 1, 'Scroller nel catalogo')
  if (touch) await link.tap()
  else await link.press('Enter')
  const blocks = page.locator('.scroller-guide .component-example')
  await blocks.first().waitFor()
  assert.deepEqual(await blocks.evaluateAll(nodes => nodes.map(n => n.getAttribute('aria-labelledby'))),
    ids.map(id => 'componenti/scroller/' + id))
  const regions = blocks.locator('.loruni-scroller [role=region]')
  const rail = regions.nth(1)
  const move = async el => {
    await el.evaluate(n => n.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = await el.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  }
  await setTheme(page, theme)
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await regions.count(), 5)
  assert.deepEqual(await regions.evaluateAll(ns => ns.map(n => [
    n.scrollWidth > n.clientWidth, n.scrollHeight > n.clientHeight,
    n.tabIndex === 0 && !!n.getAttribute('aria-label') && n.checkVisibility({ opacityProperty: true }),
  ])), [[false, true, true], [true, false, true], [true, true, true], [false, true, true], [true, false, true]])
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await regions.evaluateAll(ns => ns.forEach(n => n.scrollTo(0, 0)))
  assert.ok(await rail.evaluate(n => {
    const outward = deltaY => n.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }))
    n.scrollLeft = n.scrollWidth
    const right = outward(100)
    n.scrollLeft = 0
    return outward(-100) && right
  }), 'entrambi i bordi lasciano libero lo scorrimento')
  await move(rail)
  const start = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, 120)
  await page.waitForFunction(() => document.querySelectorAll('.loruni-scroller [role=region]')[1].scrollLeft > 0)
  assert.equal(await page.evaluate(() => scrollY), start)
  const x = await rail.evaluate(n => n.scrollLeft)
  await page.mouse.wheel(0, -60)
  assert.ok(await rail.evaluate(n => n.scrollLeft) < x)
  await rail.evaluate(n => n.scrollLeft = n.scrollWidth)
  await page.mouse.wheel(0, 100)
  await page.waitForFunction(y => scrollY > y, start)
  await page.waitForTimeout(250)
  await move(rail)
  await rail.evaluate(n => n.scrollLeft = 0)
  const y = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, -100)
  await page.waitForFunction(top => scrollY < top, y)
  await page.waitForTimeout(250)
  for (const [i, expected] of [[0, false], [1, true], [2, false]]) {
    const canceled = await regions.nth(i).evaluate(n => [{}, { ctrlKey: true }, { shiftKey: true }, { deltaX: 45 }]
      .map(options => !n.dispatchEvent(new WheelEvent('wheel', { deltaY: 10, cancelable: true, ...options }))))
    assert.deepEqual(canceled, [expected, false, false, false])
  }
  await rail.evaluate(n => n.scrollLeft = 0)
  await rail.press('ArrowRight')
  await page.waitForTimeout(300)
  assert.ok(await rail.evaluate(n => n.scrollLeft > 0))
  if (touch) {
    await move(rail)
    await rail.evaluate(n => n.scrollLeft = 0)
    const session = await page.context().newCDPSession(page)
    const r = await rail.boundingBox()
    for (let i = 0; i <= 8; i++) {
      await session.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: r.x + r.width * .8 - i * 14, y: r.y + r.height / 2 }] })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await session.detach()
    assert.ok(await rail.evaluate(n => n.scrollLeft > 0))
  }
  for (const i of [3, 4]) {
    const region = regions.nth(i)
    const axis = i === 3 ? 'scrollTop' : 'scrollLeft'
    const buttons = blocks.nth(i).locator('.loruni-scroller button')
    const first = buttons.first(), last = buttons.last()
    await move(region)
    assert.equal(await buttons.count(), 2)
    assert.ok(await first.isDisabled() && await last.isEnabled())
    assert.ok(await buttons.evaluateAll(ns => ns.every(n =>
      n.getAttribute('aria-label') && document.getElementById(n.getAttribute('aria-controls')) &&
      n.querySelector('svg').checkVisibility({ opacityProperty: true }))))
    const step = await region.evaluate((n, i) => {
      const [a, b] = n.children
      return i === 3 ? b.offsetTop - a.offsetTop : b.offsetLeft - a.offsetLeft
    }, i)
    const position = () => region.evaluate((n, key) => n[key], axis)
    await last.press('Enter')
    await page.waitForTimeout(85)
    const midway = await position()
    assert.ok(midway > 0 && midway < step, 'passo intermedio ' + midway)
    await first.press('Space')
    await page.waitForTimeout(500)
    assert.equal(await position(), 0)
    if (touch) await last.tap()
    else await last.click()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(60)
    assert.ok(Math.abs(await position() - step) <= 1)
    await first.press('Enter')
    assert.equal(await position(), 0)
    await region.evaluate(n => n.scrollTo(n.scrollWidth, n.scrollHeight))
    await page.waitForTimeout(100)
    assert.ok(await last.isDisabled() && await first.isEnabled())
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
  const sources = []
  for (const block of await blocks.all()) {
    const toggle = codeToggle(block)
    await expectCode(toggle, false)
    await toggle.press('Enter')
    await expectCode(toggle, true)
    const code = await block.locator('pre code').innerText()
    assert.match(code, /<Scroller\b/)
    await block.getByRole('button', { name: /^Copia codice/ }).press('Enter')
    assert.equal(await page.evaluate(() => window.copied), code)
    sources.push(code)
    await toggle.press('Space')
    await expectCode(toggle, false)
  }
  if (width === 1440 && theme === 'light') compile(sources)
  await page.evaluate(() => { window.deny = true })
  await codeToggle(blocks.first()).press('Enter')
  await blocks.first().getByRole('button', { name: /^Copia codice/ }).press('Enter')
  await blocks.first().getByText('Copia manualmente il codice qui sotto.').waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(width, theme, 'px · Scroller, 5 esempi, temi, movimento e codice OK')
}

try {
  for (const size of [[1440, 960], [390, 844], [320, 740]]) {
    for (const theme of ['light', 'dark']) await check(...size, theme)
  }
} finally {
  await browser.close()
  await server.close()
}
