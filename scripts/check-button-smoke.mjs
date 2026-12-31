// Sample the surface away from the label and confirmation mark.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4198, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4198/') + '#componenti/button'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-wide button:first-child')
  const count = page.locator('.button-wide output')
  await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(420)

  const pixels = async (time, target = button) => {
    await target.evaluate(async (el, ms) => {
      for (const a of el.getAnimations({ subtree: true })) {
        if (a.playState === 'running') {
          a.pause()
          a.currentTime = ms
        }
      }
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, time)
    const png = await page.screenshot({ clip: await target.boundingBox() })
    return page.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
      const { width, height } = bitmap
      const ctx = new OffscreenCanvas(width, height).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      const { data } = ctx.getImageData(0, 0, width, height)
      return Array.from({ length: 76 }, (_, i) => {
        const x = Math.floor(width * (i < 38 ? i + 3 : i + 22) / 100)
        return [0.15, 0.28, 0.5, 0.72, 0.85].map(y => data[(Math.floor(height * y) * width + x) * 4])
      })
    }, Array.from(png))
  }

  await button.hover()
  const late = await pixels(405)
  const strands = late.filter(row => Math.max(...row) - Math.min(...row) >= 6).length
  await button.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.finish()))
  await page.waitForTimeout(100)
  await page.mouse.down()
  await page.waitForTimeout(45)
  await page.mouse.up()
  assert.match(await count.innerText(), /\b1\b/)
  const before = (await pixels(310)).flat()
  await page.mouse.down()
  const after = (await pixels(1)).flat()
  const jump = before.reduce((sum, v, i) => sum + Math.abs(v - after[i]), 0) / before.length
  console.log({ strands, jump })
  await page.mouse.up()
  assert.match(await count.innerText(), /\b1\b/)
  assert.ok(strands >= 10, 'volute ancora visibili verso la fine del passaggio')
  assert.ok(jump < 5, 'la seconda pressione conserva il colore visibile durante il rilascio')
  await page.evaluate(() => document.getAnimations().forEach(a => a.play()))
  await page.waitForTimeout(1000)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(420)
  await button.hover()
  await page.waitForTimeout(70)
  await page.mouse.dblclick(...await button.evaluate(el => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return [x + width / 2, y + height / 2]
  }), { delay: 32 })
  assert.match(await count.innerText(), /\b2\b/)
  const check = button.locator('.lucide-check')
  assert.ok(await check.isVisible())
  assert.equal(await button.getAttribute('aria-disabled'), 'true')
  const timing = await button.evaluate(async el => {
    const start = performance.now()
    const result = await new Promise(resolve => {
      const observer = new MutationObserver(() => {
        if (el.querySelector('.lucide-check')) return
        observer.disconnect()
        resolve({ blocked: performance.now() - start, enabled: !el.hasAttribute('aria-disabled') })
      })
      observer.observe(el, { childList: true })
      setTimeout(() => { observer.disconnect(); resolve({ blocked: 0, enabled: false }) }, 1500)
    })
    await new Promise(resolve => setTimeout(resolve, 400))
    return result
  })
  // The double click and the two reads above have already used part of the 900 ms.
  assert.ok(timing.blocked >= 700 && timing.enabled, 'blocco fino alla scomparsa della spunta')
  assert.equal(await button.evaluate(el => el.getAnimations({ subtree: true }).length), 0)
  // The size examples do not confirm an outcome. They remain repeatable.
  const repeat = page.locator('.button-sizes button').first()
  await repeat.hover()
  await page.waitForTimeout(600)
  await page.mouse.down()
  await page.waitForTimeout(45)
  await page.mouse.up()
  const first = (await pixels(310, repeat)).flat()
  await page.mouse.down()
  const second = (await pixels(1, repeat)).flat()
  await page.mouse.up()
  assert.ok(first.reduce((sum, v, i) => sum + Math.abs(v - second[i]), 0) / first.length < 5)
  assert.match(await page.locator('.button-result').innerText(), /\b2\b/)
  await repeat.evaluate(el => el.getAnimations({ subtree: true }).forEach(a => a.play()))
  await page.waitForTimeout(1000)
  await repeat.dblclick({ delay: 32 })
  assert.match(await page.locator('.button-result').innerText(), /\b4\b/)
  assert.equal(await repeat.locator('.lucide-check').count(), 0)
  console.log('Fumo, seconda pressione e doppio clic in ingresso OK', url)
} finally {
  await browser.close()
  await server?.close()
}
