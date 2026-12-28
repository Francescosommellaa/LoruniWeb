// The return to hover must follow the click across the surface, even with no mouse movement.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/button'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  await page.goto(url)
  const button = page.locator('.button-preview button')
  await page.getByLabel('Larghezza', { exact: true }).selectOption('full')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(420)

  // Seek the return only once the check has disappeared.
  async function sample(ms) {
    if (ms !== undefined) await button.evaluate(async (el, time) => {
      for (const a of el.getAnimations({ subtree: true })) {
        if (a.effect.getTiming().iterations === Infinity) continue
        a.pause()
        a.currentTime = time
      }
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, ms)
    const png = await page.screenshot({ clip: await button.boundingBox() })
    return page.evaluate(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: 'image/png' }))
      const { width, height } = bitmap
      const ctx = new OffscreenCanvas(width, height).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      const row = ctx.getImageData(0, Math.floor(height / 2), width, 1).data
      return [0.38, 0.08].map(x => row[Math.floor(x * width) * 4])
    }, Array.from(png))
  }

  const rest = await sample()
  await button.hover()
  await page.waitForTimeout(720)
  const hover = await sample()
  for (const duration of [45, 600]) {
    await page.mouse.down()
    await page.waitForTimeout(duration)
    await page.mouse.up()
    const check = button.locator('.lucide-check')
    await page.waitForTimeout(670)
    assert.ok(await check.isVisible())
    const during = await sample()
    assert.ok(during.every((red, i) => Math.abs(red - rest[i]) < 8), 'fondo stabile con la spunta')
    assert.equal(await button.getAttribute('aria-disabled'), 'true')
    await check.waitFor({ state: 'detached', timeout: 1600 })
    assert.ok(await button.isEnabled())
    const frames = []
    for (let ms = 0; ms <= 320; ms += 40) frames.push(await sample(ms))
    console.log('Pressione di', duration, 'ms, centro e bordo', frames)
    assert.ok(frames.some(([, edge]) => Math.abs(edge - rest[1]) < 8), 'il clic raggiunge il bordo')
    assert.ok(frames.filter(([center, edge]) => edge - center >= 10).length >= 2,
      'l’hover riaffiora al centro mentre il bordo conserva il colore del clic')
    assert.ok(frames.at(-1).every((red, i) => Math.abs(red - hover[i]) < 3), 'nessuno stacco alla fine')
    await button.evaluate(el => {
      for (const a of el.getAnimations({ subtree: true })) {
        if (a.effect.getTiming().iterations !== Infinity) a.play()
      }
    })
    await page.waitForTimeout(500)
    assert.equal(await button.evaluate(el => el.matches(':hover') && !el.getAnimations({ subtree: true }).length), true)
    assert.deepEqual(await sample(), hover)
  }
  assert.match(await page.locator('.button-preview output').innerText(), /\b2\b/)
  await page.mouse.click(...await button.evaluate(el => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return [x + width / 2, y + height / 2]
  }))
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1050)
  assert.deepEqual(await sample(), rest)
  assert.match(await page.locator('.button-preview output').innerText(), /\b3\b/)
  console.log('Ritorno continuo in hover dopo clic e tenuta OK', url)
} finally {
  await browser.close()
  await server?.close()
}
