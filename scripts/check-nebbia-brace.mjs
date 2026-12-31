import { setTheme } from './studio-theme.mjs'
// Build site and Studio first. Pass Playwright and optionally the published Studio origin.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome', ignoreDefaultArgs: ['--hide-scrollbars'] })
const serve = (root, port) => preview({ root, preview: { host: '127.0.0.1', port, strictPort: true }, logLevel: 'error' })
const site = await serve('.', 4225)
const studio = process.argv[3] ? null : await serve('studio', 4226)
const url = (process.argv[3] || 'http://127.0.0.1:4226/') + '#componenti/brace'
const errors = []

async function test(page, area, text, axis, dark = false) {
  const horizontal = axis === 'x'
  const mouse = page.mouse
  await page.evaluate(() => getSelection().removeAllRanges())
  await area.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(300)
  const start = await area.evaluate((el, horizontal) => {
    const r = el.getBoundingClientRect()
    return horizontal ? r.left + el.clientLeft : r.top + el.clientTop
  }, horizontal)
  const line = await text.evaluate(el => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return range.getClientRects()[0]
  })
  // Compare the entire strip just outside the scrollport with its unselected pixels.
  const clip = horizontal
    ? { x: Math.round(start) - 24, y: Math.round(line.y) - 8, width: 24, height: Math.round(line.height) + 16 }
    : { x: Math.round(line.x) - 16, y: Math.round(start) - 24, width: Math.round(line.width) + 32, height: 24 }
  const pixels = () => page.screenshot({ clip })
  const baseline = await pixels()
  const outside = async label => assert.ok(baseline.equals(await pixels()), axis + ' velo fuori dal bordo durante ' + label)
  const boxes = page.locator('.nebbia i')
  const selection = () => page.evaluate(() => getSelection().toString())
  const y = line.y + line.height / 2
  await mouse.move(line.right - 2, y)
  await mouse.down()
  await mouse.move(line.x + 2, y, { steps: 10 })
  await page.waitForTimeout(80)
  assert.ok((await selection()).length >= 4)
  assert.equal(await boxes.count(), 1)
  const scroll = async distance => {
    await area.evaluate((el, [axis, distance]) => el.scrollTo({
      [axis === 'x' ? 'left' : 'top']: distance, behavior: 'instant',
    }), [axis, distance])
    await page.waitForTimeout(90)
  }
  const partial = Math.round(line[axis] - start + (horizontal ? line.width : line.height) / 2)
  await scroll(partial)
  await outside('trascinamento')
  assert.equal(await boxes.count(), 1)
  await mouse.up()
  await page.waitForTimeout(280)
  await outside('rilascio')
  // Native drag autoscroll can move either endpoint until the button is released.
  const value = await selection()
  assert.ok(value.length > 0)
  const [offset, size] = await area.evaluate((el, axis) => {
    const r = getSelection().getRangeAt(0).getClientRects()[0]
    return axis === 'x' ? [el.scrollLeft + r.left, r.width] : [el.scrollTop + r.top, r.height]
  }, axis)
  await scroll(Math.round(offset - start + size / 2))
  await outside('scorrimento parziale')
  assert.equal(await boxes.count(), 1)
  assert.equal(await selection(), value)
  await scroll(Math.ceil(offset - start + size) + 3)
  await outside('uscita')
  assert.equal(await boxes.count(), 0)
  assert.equal(await selection(), value)
  await scroll(0)
  assert.equal(await boxes.count(), 1)
  assert.equal(await selection(), value)
  const style = await boxes.first().evaluate(el => {
    const s = getComputedStyle(el)
    return [s.backgroundColor, s.borderRadius, s.filter, Number(s.opacity)]
  })
  assert.deepEqual(style, ['rgb(231, 69, 29)', '8px', 'blur(0.75px)', dark ? 0.28 : 0.20])
  console.log(axis, dark ? 'scuro' : 'chiaro', 'ritaglio, uscita e rientro OK', style)
}

try {
  const page = await browser.newPage({ viewport: { width: 540, height: 844 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:4225/cookie-policy')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  const table = page.locator('.legal-table-scroll')
  await test(page, table, table.locator('th').first(), 'x')
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[1440, 960], [390, 844], [320, 740]]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(450)
    for (const surface of ['light', 'dark']) {
      await setTheme(page, surface)
      const area = page.locator('.brace-study .brace[data-surface="' + surface + '"]')
      await test(page, area, area.locator('li span').first(), 'y', surface === 'dark')
    }
    console.log(width, 'Brace su entrambi i fondi OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await studio?.close()
  await site.close()
}
