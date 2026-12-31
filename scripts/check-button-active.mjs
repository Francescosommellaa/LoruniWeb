import { buttonReference } from './button-reference.mjs'
// Use the same built Studio and Chrome as check-button-wave.mjs.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4196, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4196/') + '#componenti/button'

// Compare the inner liquid away from the label and the two moving end caps.
async function interior(page, button) {
  const png = await page.screenshot({ clip: await button.boundingBox() })
  return page.evaluate(async bytes => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
    const { width, height } = bitmap
    const ctx = new OffscreenCanvas(width, height).getContext('2d')
    ctx.drawImage(bitmap, 0, 0)
    const { data } = ctx.getImageData(0, 0, width, height)
    const pixels = []
    for (let x = Math.ceil(width * 0.32); x < width * 0.68; x += 2) {
      for (const y of [0.12, 0.18, 0.82, 0.88]) pixels.push(data[(Math.floor(height * y) * width + x) * 4])
    }
    return pixels
  }, Array.from(png))
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-wide button:first-child')
  await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(420)
  await button.hover()
  await page.waitForTimeout(680)
  await page.mouse.down()
  await page.waitForTimeout(660)
  const start = Date.now()
  const a = await interior(page, button)
  await page.waitForTimeout(520)
  const b = await interior(page, button)
  await page.waitForTimeout(Math.max(0, 1650 - (Date.now() - start)))
  const c = await interior(page, button)
  for (const next of [b, c]) {
    const changed = a.filter((v, i) => Math.abs(v - next[i]) >= 8).length / a.length
    console.log('Inner flow', changed)
    assert.ok(changed > 0.15, 'variazione interna anche dopo il vecchio ciclo di 1650 ms')
  }
  await page.mouse.up()

  const inspect = el => {
    const bounds = el.getBoundingClientRect()
    const content = el.querySelector('.button-content').getBoundingClientRect()
    const style = getComputedStyle(el)
    return {
      center: content.y + content.height / 2 - bounds.y - bounds.height / 2,
      ink: style.color, border: style.borderColor, background: style.backgroundColor,
      underline: getComputedStyle(el.querySelector('.button-label'), '::after').height,
    }
  }
  const reference = await buttonReference(page)
  for (const motion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion: motion })
    await reference.emulateMedia({ reducedMotion: motion })
    for (const variant of ['primary', 'secondary', 'outline', 'ghost']) {
      await page.mouse.move(0, 0)
      const live = page.locator('.button-types [data-size=medium][data-variant=' + variant + ']')
      const cell = reference.locator('section [data-variant="' + variant + '"][data-sample="active"]')
      const fixed = await cell.evaluate(inspect)
      assert.ok(Math.abs(fixed.center) <= 0.5, variant + ' centrato')
      await cell.scrollIntoViewIfNeeded()
      assert.deepEqual(await cell.evaluate(inspect), fixed)
      assert.equal(await cell.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
      await live.hover()
      await page.mouse.down()
      await page.waitForTimeout(550)
      assert.deepEqual(await live.evaluate(inspect), fixed, variant + ' pressione reale')
      await page.mouse.move(0, 0)
      await page.mouse.up()
    }
  }
  console.log('Correnti e quattro Active OK', url)
} finally {
  await browser.close()
  await server?.close()
}
