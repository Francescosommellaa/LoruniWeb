import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4292, strictPort: true }, logLevel: 'error',
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const response = await page.goto('http://127.0.0.1:4292/#componenti/cursor')
  const stage = page.locator('.smoke-stage')
  const button = stage.getByRole('button', { name: 'Cambia scena' })
  await button.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  await stage.scrollIntoViewIfNeeded()
  const box = await stage.boundingBox()
  const surface = () => page.mouse.move(box.x + box.width * .45, box.y + box.height * .45)
  await surface()
  await page.waitForTimeout(220)

  // A page screenshot omits the native pointer. Decode its first-choice image
  // on each paint and measure the ring, the corners and the centre separately.
  await page.evaluate(() => {
    window.samples = []
    function sample() {
      const cursor = getComputedStyle([...document.querySelectorAll(':hover')].at(-1)).cursor
      const url = /^url\("([^"]+)"\) 12 12,/.exec(cursor)?.[1]
      if (url && url !== window.last) {
        window.last = url
        const img = new Image()
        img.src = url
        window.samples.push(img.decode().then(() => {
          const ctx = new OffscreenCanvas(96, 96).getContext('2d')
          ctx.drawImage(img, 0, 0, 96, 96)
          const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3]
          const ring = Array.from({ length: 32 }, (_, x) => alpha(x, 48)).findIndex(a => a > 80)
          return [ring, alpha(48, 48), alpha(33, 33)]
        }))
      }
      window.tick = requestAnimationFrame(sample)
    }
    sample()
  })
  await button.hover()
  await page.waitForTimeout(210)
  const frames = await page.evaluate(() => {
    cancelAnimationFrame(window.tick)
    return Promise.all(window.samples)
  })
  console.log('Anello, centro e angolo', frames)
  assert.ok(frames.length >= 5, 'Immagine → pulsante senza passaggi intermedi')
  const first = frames[0], last = frames.at(-1)
  assert.ok(first[0] > last[0] && first[2] > 100 && last[1] > 240)
  assert.ok(frames.some(([x, dot, corner]) =>
    x < first[0] && x > last[0] && dot > 10 && dot < 240 && corner > 0 && corner < first[2]),
  'Anello e simboli devono cambiare insieme')
  for (let i = 0; i < 3; i++) {
    await page.mouse.down()
    await page.waitForTimeout(38)
    await page.mouse.up()
    await surface()
    await button.hover()
  }
  await page.waitForTimeout(200)
  const cursor = () => button.evaluate(el => getComputedStyle(el).cursor)
  assert.match(await cursor(), /^url\("[^"]+\/cursor-next-[\w-]+\.svg"\) 12 12, pointer$/)
  await page.mouse.down()
  await page.waitForTimeout(45)
  assert.match(await cursor(), /^url\("blob:.*12 12, url\(".*cursor-press-.*12 12, pointer$/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.up()
  assert.doesNotMatch(await cursor(), /url\(/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const toggle = page.locator('[data-preview=hover] button')
  await toggle.hover()
  await page.waitForTimeout(200)
  assert.match(await toggle.evaluate(el => getComputedStyle(el).cursor), /^url\("[^"]+\/cursor-hover-[\w-]+\.svg"\) 12 12, pointer$/)
  assert.deepEqual(errors, [])
  const policy = response.headers()['content-security-policy']
  assert.match(policy, /(?:^|; )img-src 'self' blob:(?:;|$)/)
  assert.match(policy, /^default-src 'self';/)
  assert.match(policy, /connect-src 'none'(?:;|$)/)
  console.log('Cursor PASS, dissolvenza, inversioni, movimento ridotto e policy immagini')
} finally {
  await browser.close()
  await server.close()
}
