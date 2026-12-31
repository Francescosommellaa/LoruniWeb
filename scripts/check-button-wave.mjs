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
async function surface(page, button) {
  const clip = await button.boundingBox()
  const png = await page.screenshot({ clip })
  return page.evaluate(async bytes => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
    const { width, height } = bitmap
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext('2d')
    context.drawImage(bitmap, 0, 0)
    const { data } = context.getImageData(0, 0, width, height)
    const red = (x, y) => data[(Math.floor(y * height) * width + Math.floor(x * width)) * 4]
    const profile = [0.24, 0.5, 0.76].flatMap(y =>
      Array.from({ length: 90 }, (_, i) => red((i + 5) / 100, y)))
    return { center: red(0.39, 0.5), edge: red(0.08, 0.5), profile }
  }, Array.from(png))
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-wide button:first-child')
  const count = page.locator('.button-wide output')
  const wait = ms => page.waitForTimeout(ms)
  await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.evaluate(() => document.fonts.ready)
  await wait(400)
  const rest = await surface(page, button)
  await button.hover()
  await wait(120)
  const opening = await surface(page, button)
  assert.ok(opening.center < opening.edge - 10, 'hover dal centro verso i bordi')
  await wait(450)
  const hover = await surface(page, button)
  assert.ok(hover.edge < rest.edge - 30)
  await page.mouse.down()
  await wait(480)
  const hold = await surface(page, button)
  await wait(410)
  const later = await surface(page, button)
  for (const frame of [hold, later]) {
    assert.ok(Math.abs(frame.center - rest.center) < 6, 'colore originale al centro')
    assert.ok(Math.abs(frame.edge - hover.edge) < 6, 'il fronte resta dentro il pulsante')
    const row = frame.profile.slice(90, 180)
    const covered = row.filter(channel => channel > (rest.center + hover.center) / 2).length
    assert.ok(covered >= 52 && covered <= 68, 'ampiezza al 60%: ' + covered)
  }
  assert.ok(hold.profile.filter((v, i) => Math.abs(v - later.profile[i]) > 7).length > 8, 'profilo vivo durante la tenuta')
  assert.match(await count.innerText(), /\b0\b/)
  await page.mouse.up()
  await wait(310)
  const released = await surface(page, button)
  assert.ok(Math.abs(released.edge - rest.edge) < 8, 'rilascio fino ai bordi')
  assert.match(await count.innerText(), /\b1\b/)
  await wait(900)
  assert.equal((await surface(page, button)).edge, hover.edge)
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
  assert.ok(Math.abs((await surface(page, button)).center - rest.center) < 6)
  await page.keyboard.up('Space')
  assert.match(await count.innerText(), /\b2\b/)
  await wait(1050)
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  console.log('Onda centrale, tenuta, rilascio, annullamento e tastiera OK', url)
} finally {
  await browser.close()
  await server?.close()
}
