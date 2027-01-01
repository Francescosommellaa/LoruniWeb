import { checkWideButtons } from './wide-button.mjs'
// Run after studio:deploy with an existing Playwright installation, then repeat against the Studio URL.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4195, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4195/') + '#componenti/button'

// Read actual rendered pixels away from the label, border and check mark.
async function surface(page, button, channel) {
  const clip = await button.boundingBox()
  const png = await page.screenshot({ clip })
  return page.evaluate(async ([bytes, offset]) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
    const { width, height } = bitmap
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext('2d')
    context.drawImage(bitmap, 0, 0)
    const { data } = context.getImageData(0, 0, width, height)
    const index = (x, y) => (Math.floor(y * height) * width + Math.floor(x * width)) * 4
    const value = (x, y) => data[index(x, y) + offset]
    const profile = [0.24, 0.5, 0.76].flatMap(y =>
      Array.from({ length: 90 }, (_, i) => value((i + 5) / 100, y)))
    // The label is light on Primary and dark on Secondary. Both inks are on
    // the resting side of the red midpoint, so keep the original 90 red samples.
    const row = offset === 0 ? profile.slice(90, 180)
      : Array.from({ length: 90 }, (_, i) => data[index((i + 5) / 100, 0.5)])
    const edge = index(0.08, 0.5)
    const rgb = Array.from(data.subarray(edge, edge + 3))
    return { rgb, row, center: value(0.39, 0.5), edge: value(0.08, 0.5), profile }
  }, [Array.from(png), channel])
}

function checkWidth(covered) {
  assert.ok(covered >= 52 && covered <= 68, 'ampiezza al 60%: ' + covered)
}

// Also measure the cut behind the text, independently of the visible ink.
async function cutWidth(button) {
  return button.locator('.button-wave canvas').evaluate(canvas => {
    const { width, height } = canvas
    const { data } = canvas.getContext('2d').getImageData(0, Math.floor(height / 2), width, 1)
    const row = Array.from({ length: 90 }, (_, i) => data[Math.floor((i + 5) * width / 100) * 4 + 3])
    return row.filter(alpha => alpha < 128).length
  })
}

async function verify(page, button, palette) {
  const count = page.locator('.button-wide output')
  const wait = ms => page.waitForTimeout(ms)
  const rest = await surface(page, button, palette.channel)
  assert.deepEqual(rest.rgb, palette.rest)
  await button.hover()
  await wait(120)
  const opening = await surface(page, button, palette.channel)
  assert.ok(opening.center < opening.edge - 10, 'hover dal centro verso i bordi')
  await wait(450)
  const hover = await surface(page, button, palette.channel)
  assert.deepEqual(hover.rgb, palette.hover)
  assert.ok(hover.edge < rest.edge - 30)
  await page.mouse.down()
  await wait(480)
  const hold = await surface(page, button, palette.channel)
  checkWidth(await cutWidth(button))
  await wait(410)
  const later = await surface(page, button, palette.channel)
  checkWidth(await cutWidth(button))
  const midpoint = palette.channel === 0 ? (rest.center + hover.center) / 2 : (rest.rgb[0] + hover.rgb[0]) / 2
  for (const frame of [hold, later]) {
    assert.ok(Math.abs(frame.center - rest.center) < 6, 'colore originale al centro')
    assert.ok(Math.abs(frame.edge - hover.edge) < 6, 'il fronte resta dentro il pulsante')
    checkWidth(frame.row.filter(red => rest.rgb[0] > hover.rgb[0] ? red > midpoint : red < midpoint).length)
  }
  assert.ok(hold.profile.filter((v, i) => Math.abs(v - later.profile[i]) > 7).length > 8, 'profilo vivo durante la tenuta')
  assert.match(await count.innerText(), /\b0\b/)
  await page.mouse.up()
  await wait(310)
  const released = await surface(page, button, palette.channel)
  assert.ok(Math.abs(released.edge - rest.edge) < 8, 'rilascio fino ai bordi')
  assert.match(await count.innerText(), /\b1\b/)
  await wait(900)
  assert.equal((await surface(page, button, palette.channel)).edge, hover.edge)
  await page.mouse.down()
  await wait(480)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  assert.match(await count.innerText(), /\b1\b/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await button.focus()
  await page.keyboard.down('Space')
  await wait(550)
  assert.ok(Math.abs((await surface(page, button, palette.channel)).center - rest.center) < 6)
  await page.keyboard.up('Space')
  assert.match(await count.innerText(), /\b2\b/)
  await wait(1050)
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  console.log('Onda centrale, tenuta, rilascio, annullamento e tastiera OK', url)
}

try {
  await checkWideButtons(browser, url, 400, verify)
} finally {
  await browser.close()
  await server?.close()
}
