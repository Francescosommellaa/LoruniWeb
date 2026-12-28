import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright')
const browser = await chromium.launch({ channel: 'chrome' })
const server = process.argv[3] ? null : await preview({
  root: 'studio', preview: { host: '127.0.0.1', port: 4199, strictPort: true }, logLevel: 'error',
})
const url = (process.argv[3] || 'http://127.0.0.1:4199/') + '#componenti/cursor'

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, reducedMotion: 'no-preference' })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  page.on('request', r => { if (new URL(r.url()).origin !== new URL(url).origin) errors.push('Richiesta esterna') })
  await page.goto(url)
  const stage = page.locator('.smoke-stage')
  const next = stage.getByRole('button', { name: 'Cambia scena' })
  await next.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(380)
  assert.equal(await page.locator('.smoke-settings, .gesture-samples').count(), 0)
  await stage.getByRole('button', { name: 'Scena precedente' }).click()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1200)
  assert.ok(await stage.getByText('Scuro', { exact: true }).isVisible())
  const box = await stage.boundingBox()
  const x = Math.round(box.x), y = Math.round(box.y + 242)
  // Sample the plain surface over 400 px behind the end of the gesture.
  const snapshot = () => page.screenshot({ clip: { x: x + 65, y: y - 57, width: 138, height: 112 } })
  const rest = await snapshot()
  await page.mouse.move(x + 32, y)
  await page.mouse.move(x + 185, y, { steps: 8 })
  assert.ok((await snapshot()).equals(rest), 'Il passaggio senza pressione non emette fumo')
  await page.mouse.move(x + 32, y)
  await page.mouse.down()
  await page.mouse.move(x + 640, y, { steps: 22 })
  const trail = await snapshot()
  assert.ok(!trail.equals(rest), 'Il primo tratto rimane nello spazio')
  await page.mouse.move(x + box.width + 16, y)
  await page.mouse.up()
  const drift = await snapshot()
  assert.ok(!drift.equals(rest) && !drift.equals(trail), 'La scia evolve dopo l’uscita')
  const result = await page.evaluate(async list => {
    const [base, smoke] = await Promise.all(list.map(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data
    }))
    let visible = 0, peak = 0, tint = 0
    for (let i = 0; i < base.length; i += 4) {
      // Recover coverage independently for R, G and B, allowing for rounding.
      const alpha = n => (smoke[i + n] - base[i + n]) / (255 - base[i + n])
      const r = alpha(0), g = alpha(1), b = alpha(2)
      if (r > .04) visible++
      peak = Math.max(peak, r, g, b)
      tint = Math.max(tint, Math.abs(r - g), Math.abs(r - b))
    }
    return { visible, peak, tint }
  }, [Array.from(rest), Array.from(trail)])
  assert.ok(result.visible > 100 && result.peak < .85 && result.tint < .02, JSON.stringify(result))
  await page.waitForTimeout(1200)
  assert.ok((await snapshot()).equals(rest), 'Ripristino completo')
  await page.mouse.move(x + 127, y)
  await page.mouse.down()
  assert.ok((await snapshot()).equals(rest), 'La sola pressione non emette fumo')
  await page.mouse.up()
  assert.ok((await snapshot()).equals(rest), 'Nessuna emissione al clic da fermo')
  await page.mouse.move(x + 185, y, { steps: 6 })
  assert.ok((await snapshot()).equals(rest), 'Il movimento dopo il rilascio non emette fumo')
  await stage.getByRole('button', { name: 'Scena precedente' }).click()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1200)
  assert.ok(await stage.getByText('Chiaro', { exact: true }).isVisible())
  const light = await snapshot()
  await page.mouse.move(x + 32, y)
  await page.mouse.down()
  await page.mouse.move(x + 640, y, { steps: 22 })
  await page.mouse.up()
  const gray = await snapshot()
  const contrast = await page.evaluate(async list => {
    const [base, smoke] = await Promise.all(list.map(async bytes => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
      ctx.drawImage(bitmap, 0, 0)
      return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data
    }))
    let visible = 0, peak = 0, tint = 0
    for (let i = 0; i < base.length; i += 4) {
      const delta = base[i] - smoke[i]
      if (delta > 8) visible++
      peak = Math.max(peak, delta)
      tint = Math.max(tint, Math.abs(delta - base[i + 1] + smoke[i + 1]), Math.abs(delta - base[i + 2] + smoke[i + 2]))
    }
    return { visible, peak, tint }
  }, [Array.from(light), Array.from(gray)])
  assert.ok(contrast.visible > 100 && contrast.peak < 85 && contrast.tint < 5, JSON.stringify(contrast))
  await page.waitForTimeout(1200)
  assert.ok((await snapshot()).equals(light), 'Dissolvenza completa su Chiaro')
  console.log('SmokeEffect PASS', { dark: result, light: contrast })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
